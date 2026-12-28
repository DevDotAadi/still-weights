# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "pillow", "aggdraw", "fonttools", "brotli", "imageio-ffmpeg"]
# ///
"""Generate Still Weights’ original illustrative loop with uv run tools/render_plate.py.

The procedures below define synthetic fields, not trained checkpoints. Each
frame is a new projection of the same samples or a slice of a scalar field.
Reticles follow the silhouette. Readouts are normalised image intensities.
"""

from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from io import BytesIO
from math import pi
from pathlib import Path
from subprocess import PIPE, Popen
from tempfile import TemporaryDirectory

import aggdraw
import imageio_ffmpeg
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from numpy import cos, sin, sqrt
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter

TAU = 2 * pi


def rotate(a, b, angle):
    c, s = cos(angle), sin(angle)
    return c * a - s * b, s * a + c * b


@lru_cache(maxsize=2)
def seeds(n):
    # Reuse samples in latent space so fine fibres persist from frame to frame.
    rng = np.random.default_rng(412)
    return tuple(rng.random(n, dtype=np.float32) for _ in range(3))


def field(kind, t, n):
    u, v, r = seeds(n)
    a, b = TAU * u, TAU * v
    if kind == "lamellae":
        # A family of lamellae folded about a common axis.
        k = np.floor(24 * v)
        h = (k + np.power(24 * v - k, 1.8)) / 24
        phi = a + 0.14 * sin(3 * a - 6 * h + t)
        w = 0.23 + h * 0.59 + (0.14 + 0.07 * h) * cos(5 * phi + 3 * h + t * 1.4)
        w += 0.022 * sin(17 * a - 8 * h) + 0.007 * sin(73 * a + 4 * h)
        z = (
            0.37 * sin(3 * a + 6 * h + t * 2)
            + 0.13 * cos(8 * a - 4 * h)
            + 0.14 * cos(b)
        )
        x = cos(a) * w
        y = sin(a) * w
        x, z = rotate(x, z, t * 0.6 + 0.24)
        y, z = rotate(y, z, t * 0.3 + 0.1)
        x, y = rotate(x, y, 0.45 * t)
        col = 0.25 + 0.65 * (r > 0.3) + 0.4 * sin(140 * h + z * 6) ** 6
    elif kind == "strata":
        # A twisted surface split into parallel slices.
        z = 2 * v - 1
        q = sqrt(1 - z * z)
        w = q * (
            0.8
            + 0.10 * sin(5 * a + 3 * z + 0.5 * t)
            + 0.09 * cos(3 * a - 5 * z)
            + 0.06 * cos(10 * a + 8 * z)
        )
        w += 0.01 * sin(30 * a + 8 * z)
        h = np.round(42 * z) / 42
        z = 0.8 * h + 0.2 * z
        x = cos(a) * w
        y = sin(a) * w
        z = z * 0.88 + 0.11 * sin(5 * a + 4 * z) * q
        x, z = rotate(x, z, 0.65 + t * 0.5)
        y, z = rotate(y, z, -0.13 + 0.6 * t)
        x, y = rotate(x, y, 0.45 + 0.26 * t)
        col = 0.4 + 0.65 * (r > 0.42)
    elif kind == "folds":
        # Surface deformation through a pair of fixed sinusoidal layers.
        z = 2 * v - 1
        q = sqrt(1 - z * z)
        x, y = cos(a) * q, sin(a) * q
        h1 = sin(4 * x + 2 * y - 1.5 * z + 0.4 * t)
        h2 = sin(-3 * x + 4 * y + 1.8 * z + 1.1 * t)
        h3 = sin(-0.7 * x + 3 * y - 3 * z - 0.5 * t)
        h4 = sin(2 * x - 3 * y + 6 * z - 0.9 * t)
        m1 = sin(h1 * 2 + h2 * 2 + h3 * 1.1 - h4 * 1.4)
        m2 = sin(-h1 * 1.5 + h2 * 2 + h3 * 1.2 + h4 * 0.7)
        m3 = sin(h1 * 1.4 - h2 * 2 + h3 * 0.8 + h4 * 1.1)
        x = 0.67 * x + 0.18 * h1 + 0.105 * m1 + 0.04 * sin(6 * m2 + 2 * h4)
        y = 0.72 * y + 0.15 * h2 + 0.14 * m2 + 0.03 * sin(7 * m1 + 2 * h1)
        z = 0.7 * z + 0.1 * h3 + 0.13 * m3
        x, z = rotate(x, z, -0.8 + 0.6 * t)
        y, z = rotate(y, z, 0.33 - 0.25 * t)
        x, y = rotate(x, y, -0.72 - 0.2 * t)
        col = 0.9 + 0.45 * sin(63 * y - 54 * x + 18 * m1 + 9 * m2)
    else:
        raise ValueError(kind)
    return x, y, z, col


def section(t, size):
    # Level surfaces of a periodic field at a changing depth
    w = size * 5 // 4
    y, x = np.ogrid[-1 : 1 : complex(size), -1.25 : 1.25 : complex(w)]
    x, y = rotate(x, y, 0.3 * t - 0.72)
    u = x + 0.045 * sin(8 * y + 3 * x + 1.9 * t) + 0.02 * cos(14 * x - 4 * y)
    v = y + 0.05 * sin(7 * x + 6 * y - 1.1 * t) + 0.02 * sin(9 * y + 7 * x)
    z = 0.8 * t + 0.3 * cos(3 * u + 3 * v) + 0.16 * sin(4 * u - 4 * v)
    u += 0.007 * sin(43 * y + 30 * x + z * 2) * cos(23 * x - 10 * y)
    v += 0.005 * sin(71 * u + 13 * v + z) * cos(46 * u + 2 * z)
    r = sqrt(u * u + v * v + (0.46 * t) ** 2)
    a, b, c = 11 * u, 11 * v, 11 * z
    val = sin(a) * cos(b) + sin(b) * cos(c) + sin(c) * cos(a)
    val += 0.13 * sin(a * 2.8 - 2 * t) * cos(b * 5)
    val += 0.028 * cos(a * 13) * cos(b * 21 + t)
    mask = np.clip((0.79 - r) * 38, 0, 1)
    level = abs(val) + 0.36 * sin(r * 20 - 2 * t)
    micro = 0.08 * cos(22 * level) * cos(2 * a - c) + 0.036 * sin(
        33 * level + 13 * a
    ) * cos(30 * b)
    val = (
        0.34
        + 0.21 * cos(level * 3.3)
        + 0.17 * cos(level * 1.5)
        + 0.04 * cos(level * 12)
        + micro
    )
    val += 0.36 * np.exp(-(((level - 0.5) * 10) ** 2))
    val = val * mask
    val += 0.55 * np.exp(-(((r - 0.80) * 80) ** 2)) + 0.25 * np.exp(
        -(((r - 0.84) * 152) ** 2)
    )
    val += 0.36 * np.exp(-(((r - 0.74) * 87) ** 2))
    return np.uint8(np.clip(254 * gaussian_filter(val, 1.3), 0, 250))


@lru_cache(maxsize=1)
def pen_cloud():
    # Same tapered strokes as SevenPlate, sampled around the path of the pen.
    paths = [
        [(7,14,1),(6,9,2.7),(7,6,3.1),(16,7,3.4),(26,7,3.3),(40,5,3.8),
         (35,13,3.3),(27,26,3.7),(21,39,4),(17,50,3.7),(16,57,1.5)],
        [(56,11,1),(57,6,3.2),(66,6,3.5),(76,7,3.6),(91,6,3.4),
         (84,16,3.3),(77,28,3.8),(71,40,4.1),(67,51,3.5),(67,57,1.3)],
        [(60,31,1),(67,30,2.7),(78,29,2.6),(89,27,1.1)],
    ]
    rng = np.random.default_rng(77)
    clouds = []
    for i, path in enumerate(paths):
        points = np.array(path)
        length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points[:, :2], axis=0), axis=1))]
        n = int(length[-1] * 4200)
        u = rng.random(n) * length[-1]
        x, y, width = [np.interp(u, length, column) for column in points.T]
        angle = rng.random(n) * TAU
        radius = width * (0.92 + rng.normal(0, .31, n))
        dx, dy = rng.normal(size=(2, n)) * rng.choice([.42, 2.5], n, p=[.90, .10])
        clouds.append(np.float32([x + dx, y + dy, radius * cos(angle),
                                  radius * sin(angle), u, np.full(n, i)]))
    return np.hstack(clouds)


def handwriting(t, size):
    x, y, r, z, u, stroke = pen_cloud()
    # Sweep through the depth of the ink as the two samples turn inwards.
    side = np.where(stroke == 0, np.float32(-1), np.float32(1))
    angle = .42 * sin(t * 1.9) * side
    dx, depth = rotate(x - 48 - side * 25 + r, z * 2 + 4 * sin(.12 * u), angle)
    x = dx + side * (23 - 3 * t * t)
    y = y - 30 + .48 * r + depth * .28
    x, y = rotate(x, y, t * .12)
    scale = size * (.0124 + .0006 * t)
    w = size * 5 // 4
    px, py = (w / 2 + scale * x).astype(int), (size / 2 + scale * y).astype(int)
    keep = (px >= 0) & (px < w) & (py >= 0) & (py < size)
    light = .28 + .88 * np.exp(-((depth - 7 * t) / 4) ** 2)
    light += .35 * np.exp(-((y - 27 * t) / 3) ** 2)
    data = np.bincount((py * w + px)[keep], weights=light[keep], minlength=w * size)
    data = data.reshape(size, w).astype(np.float32)
    value = gaussian_filter(data, .94) + .28 * gaussian_filter(data, 5)
    return np.uint8(250 * (1 - np.exp(-value * .46)))


def render(kind, t, size, samples=4):
    if kind == "section":
        return section(t, size)
    if kind == "ink":
        return handwriting(t, size)
    n = int(size * size * samples)
    x, y, z, col = field(kind, t, n)
    # Accumulate optical depth along the viewing axis.
    w = size * 16 // 9
    scale = {"strata": .48 + .55 * ((t + .82) / 1.5) ** 2,
             "lamellae": .47, "folds": .43}[kind]
    px = (w / 2 + x * (size * scale)).astype(np.int32)
    py = (size / 2 + y * (size * scale)).astype(np.int32)
    ids = py * w + px
    ids[(py < 0) | (py >= size) | (px < 0) | (px >= w)] = w * size
    value = col * np.exp(0.92 * z)
    data = (
        np.bincount(ids, weights=value, minlength=w * size)[: w * size]
        .reshape(size, w)
        .astype(np.float32)
    )
    data = gaussian_filter(data, 1.3) / samples
    data *= (scale / .415) ** 2
    exposure = {"lamellae": 0.32, "strata": 0.35, "folds": 0.47}[kind]
    density = 1 - np.exp(-data * exposure)
    fine = gaussian_filter(density, size * 0.003)
    broad = gaussian_filter(density, size * 0.014)
    plate = density + 0.5 * (density - fine) + 0.25 * (fine - broad)
    return np.uint8(np.clip((plate * 0.84 + 0.1 * broad) * 247, 0, 255))


PUBLIC = Path(__file__).resolve().parents[1] / "public"
FPS = 24
# (field, frames, first phase, last phase)
CUTS = [
    ("folds", 64, -0.9, 0.9),
    ("ink", 68, -1, 1),
    ("section", 48, -0.96, 0.94),
    ("strata", 48, -0.82, 0.68),
    ("lamellae", 36, -0.75, 0.74),
]
WIDTH, HEIGHT = 1920, 1080


@lru_cache
def mono(size):
    font = TTFont(PUBLIC / "fonts/geist-mono-latin.woff2")
    instance = instantiateVariableFont(font, {"wght": 450})
    instance.flavor = None
    buf = BytesIO()
    instance.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def measure(frame, phase):
    # Find two boundary crossings, then sample five chords on either side.
    h, w = frame.shape
    values = []
    for side in (-1, 1):
        row = round(h * (0.5 + side * 0.075 + 0.105 * sin(phase * 2.1 + side)))
        band = frame[row - h // 64 : row + h // 64].mean(axis=0)
        border = np.flatnonzero(band > 16)
        edge = border[0 if side == -1 else -1] - side * 0.017 * h
        edge = np.clip(edge, w / 2 - .48 * h, w / 2 + .48 * h)
        values.extend([(edge - w / 2) / h, row / h])
        for j in range(5):
            y = int(h * (0.22 + 0.14 * j))
            x = int((edge + w * 0.5) * 0.5)
            r = h // 36
            values.append(frame[y - r : y + r, x - r : x + r].mean() / 255)
    return values


def annotate(frame, phase, tracks, mobile=False):
    # Directions are specified in a 1920 x 1080 image plane.
    plate = Image.new("L", (WIDTH, HEIGHT), 3)
    plate.paste(
        Image.fromarray(np.maximum(frame, 3)), ((WIDTH - frame.shape[1]) // 2, 0)
    )
    pen = aggdraw.Draw(plate)
    for y in range(44, HEIGHT, 92):
        for x in range(40, WIDTH, 92):
            for x1, y1 in [(7, 0), (0, 7)]:
                pen.line((x - x1, y - y1, x + x1, y + y1), aggdraw.Pen(240, 1.65, 84))

    # A partial angular scale behind the leads.
    def arc(angle, radius=473):
        return (960 + radius * cos(angle), 540 + radius * sin(angle))

    for start in [-1.93, 1.31]:
        for j in range(49):
            angle = start + 0.012 * j + 0.075 * phase
            dr = 12 if j % 8 == 0 else 4

            pen.line((*arc(angle), *arc(angle, 473 + dr)), aggdraw.Pen(232, 1.4, 67))
            pen.line((*arc(angle), *arc(angle + 0.012)), aggdraw.Pen(232, 1.2, 38))
    labels = []
    for side, row in zip((-1, 1), np.reshape(tracks, (2, 7))):
        cx, cy = WIDTH * 0.5 + row[0] * HEIGHT, row[1] * HEIGHT
        for j in range(5):
            if mobile and j % 2:
                continue
            theta = j * 4.7 + 1.8 * phase + side * 1.1
            tx = WIDTH * 0.5 + side * ([640, 806, 702, 818, 655][j] + 72 * cos(theta))
            if mobile:
                tx = 960 + side * (880 + 25 * cos(theta))
            ty = [130, 314, 540, 755, 924][j] + 54 * sin(theta)
            for strand in range(-2, 3):
                # Compound cubic leaders, densest near the measured boundary.
                x = tx + side * strand * (23 + 12 * cos(theta))
                y = ty + strand * (26 + 7 * sin(theta))
                path = aggdraw.Path()
                path.moveto(cx, cy)
                path.curveto(
                    cx + side * 140,
                    cy + 44 * sin(theta * 2),
                    x - side * 160,
                    y + strand * 4,
                    x,
                    y,
                )
                pen.path(
                    path,
                    aggdraw.Pen(
                        255, 2 if not strand else 1.35, 160 if not strand else 78
                    ),
                )
            pen.rectangle((tx - 4, ty - 4, tx + 4, ty + 4), aggdraw.Brush(223))
            labels.append((tx - side * 8, ty - 7, side, row[2 + j]))
        pen.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), aggdraw.Pen(250, 1.6, 235))
        pen.line((cx - 17, cy, cx + 17, cy), aggdraw.Pen(250, 1.5))
        pen.line((cx, cy - 17, cx, cy + 17), aggdraw.Pen(250, 1.5))
    pen.flush()
    draw = ImageDraw.Draw(plate)
    for x, y, side, value in labels:
        draw.text(
            (x, y),
            f"{value:.3f}",
            fill=226,
            font=mono(48 if mobile else 27),
            stroke_width=3, stroke_fill=12,
            anchor="rb" if side == 1 else "lb",
        )
    return plate


def project(task):
    path, kind, t = task
    frame = render(kind, t, HEIGHT, samples=2)
    pad = (WIDTH - frame.shape[1]) // 2
    if pad:
        frame = np.pad(frame, ((0, 0), (pad, pad)))
    np.save(path, frame)
    return measure(frame, t)


def render_cut(folder, index, spec, pool):
    kind, count, a, b = spec
    phases = np.linspace(a, b, count)
    frames = [(folder / f"{index}-{i}.npy", kind, t) for i, t in enumerate(phases)]
    tracks = np.array(list(pool.map(project, frames)))
    tracks = gaussian_filter(tracks, (1.6, 0))
    print("Finished projection", kind, flush=True)
    return [(path, phase, track) for (path, _, phase), track in zip(frames, tracks)]


def compose(cuts):
    # Dissolve the fields before drawing the marks to avoid double labels.
    frames = []
    for index, cut in enumerate(cuts):
        last_path, last_phase, last_track = cuts[index - 1][-1]
        previous = np.load(last_path)
        for i, (path, phase, track) in enumerate(cut):
            frame = np.load(path)
            if i < 2:
                alpha = (0.27, 0.73)[i]
                frame = np.uint8(previous * (1 - alpha) + frame * alpha)
                phase = last_phase * (1 - alpha) + phase * alpha
                track = last_track * (1 - alpha) + track * alpha
            else:
                # Slower readout updates let the viewer follow individual values.
                track = track.copy()
                for start in (0, 7):
                    track[start + 2 : start + 7] = cut[(i - 2) // 5 * 5 + 2][2][
                        start + 2 : start + 7
                    ]
            plate = annotate(frame, phase, track)
            output = path.with_suffix(".pgm")
            plate.save(output)
            phone = annotate(frame, phase, track, True)
            phone.resize((960, 540), Image.Resampling.LANCZOS).save(path.with_suffix(".mobile.pgm"))
            frames.append(output)
    # The loop boundary lies halfway through a continuous movement.
    middle = len(cuts[0]) // 2
    return frames[middle:] + frames[:middle]


def encode(frames):
    out = PUBLIC / "images"
    for width, height, crf in [(WIDTH, HEIGHT, 29), (960, 540, 28)]:
        cmd = [
            imageio_ffmpeg.get_ffmpeg_exe(),
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-s",
            f"{width}x{height}",
            "-pix_fmt",
            "gray",
            "-framerate",
            str(FPS),
            "-i",
            "-",
            "-an",
            "-vf",
            f"scale={width}:{height}:flags=lanczos",
            "-c:v",
            "libx264",
            "-threads",
            "6",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "slow",
            "-crf",
            str(crf),
            "-movflags",
            "+faststart",
            str(out / f"projections-{width}.mp4"),
        ]
        with Popen(cmd, stdin=PIPE) as encoder:
            for path in frames:
                with Image.open(path if width == WIDTH else path.with_suffix(".mobile.pgm")) as frame:
                    encoder.stdin.write(frame.tobytes())
        if encoder.returncode:
            raise RuntimeError("Video encoding failed")
    with Image.open(frames[0]) as frame:
        frame.resize((1280, 720), Image.Resampling.LANCZOS).save(
            out / "projections.webp", quality=82
        )


def grain():
    # Separate, tiled emulsion keeps the film's bitrate down.
    rng = np.random.default_rng(48)
    shape = (320, 320)
    grain = rng.normal(0, 1, shape)
    patches = gaussian_filter(grain, 0.85)
    grain = 0.46 * grain + 1.8 * patches
    grains = np.clip((grain - 0.9) * 82, 0, 250).astype(np.uint8)
    Image.fromarray(grains).save(PUBLIC / "images" / "grain.webp", quality=77)


if __name__ == "__main__":
    grain()
    with TemporaryDirectory() as tmp, ProcessPoolExecutor(max_workers=4) as workers:
        folder = Path(tmp)
        cuts = [render_cut(folder, i, spec, workers) for i, spec in enumerate(CUTS)]
        encode(compose(cuts))
