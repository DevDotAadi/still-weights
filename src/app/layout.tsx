import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";

const description = "Still Weights is an independent AI research initiative by Aditya Singh. Our first question is what a network’s weights can tell us about how it was trained.";

export const viewport: Viewport = {
  themeColor: "#fbfbfb",
};

export const metadata: Metadata = {
  title: { default: "Still Weights", template: "%s | Still Weights" },
  description,
  authors: [{ name: "Aditya Singh", url: "https://github.com/DevDotAadi" }],
  metadataBase: new URL("https://stillweights.org"),
  icons: {
    icon: [
      { url: "/icon-light.svg?v=4", type: "image/svg+xml", media: "(prefers-color-scheme: light)", sizes: "any" },
      { url: "/icon-dark.svg?v=4", type: "image/svg+xml", media: "(prefers-color-scheme: dark)", sizes: "any" },
    ],
  },
  openGraph: {
    title: "Still Weights",
    description,
    type: "website",
    siteName: "Still Weights",
  },
  twitter: { card: "summary_large_image", creator: "@AdityasLogs", title: "Still Weights", description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","pending");setTimeout(function(){document.documentElement.removeAttribute("data-intro")},3700)}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <SiteShell>{children}</SiteShell>
        <SpeedInsights />
      </body>
    </html>
  );
}
