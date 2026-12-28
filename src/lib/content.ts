export interface ResearchDirection {
  index: string;
  slug: string;
  title: string;
  summary: string;
  focusAreas: string[];
  figureLabel: string;
  figureCaption: string;
}

export const researchDirections: ResearchDirection[] = [
  {
    index: "01",
    slug: "weight-space-learning",
    title: "Weight-Space Learning",
    summary:
      "Investigating how neural network parameters encode information about architecture, learned representations and model behaviour.",
    focusAreas: [
      "Parameter distribution geometry",
      "Cross-run trajectory analysis",
      "Permutation-aware representations",
      "Inferring design choices from raw weights",
    ],
    figureLabel: "FIG 01 / PARAMETER MANIFOLD",
    figureCaption: "Density projection across structured weight slices.",
  },
  {
    index: "02",
    slug: "model-diagnostics",
    title: "Model Diagnostics",
    summary:
      "Exploring methods for identifying failures, anomalies and vulnerabilities within trained neural networks.",
    focusAreas: [
      "Spectral anomaly detection",
      "Dead and degenerate subspace mapping",
      "Failure signature localization",
      "Evaluation-blind behavioural checks",
    ],
    figureLabel: "FIG 02 / SPECTRAL INSPECTION",
    figureCaption: "Singular-value profile contrasting nominal and perturbed layers.",
  },
  {
    index: "03",
    slug: "model-repair",
    title: "Model Repair",
    summary:
      "Investigating whether targeted interventions can restore or improve model behaviour without extensive retraining.",
    focusAreas: [
      "Low-rank weight editing",
      "Subspace projection corrections",
      "Collateral drift measurement",
      "Lightweight recovery protocols",
    ],
    figureLabel: "FIG 03 / INTERVENTION FIELD",
    figureCaption: "Vector displacement under localized parameter correction.",
  },
];

export const currentInitiative = {
  id: "SW-001",
  slug: "learning-in-weight-space",
  title: "Learning in Weight Space",
  subtitle:
    "An introduction to learning from neural network weights.",
  status: "Essay",
  category: "Research direction",
  affiliation: "Still Weights / Aditya Singh",
};

export const openScienceResources = [
  {
    id: "github",
    name: "GitHub",
    description:
      "Source code, experiment harnesses, diagnostic utilities and reproduction scripts.",
    status: "Planned",
    availabilityNote: "No code released",
    href: null as string | null,
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    description:
      "Experimental checkpoints, curated model zoos and structured weight-space datasets.",
    status: "Planned",
    availabilityNote: "No models or datasets released",
    href: null as string | null,
  },
  {
    id: "publications",
    name: "Publications",
    description:
      "Technical reports, research notes and preprints documenting methodology and findings.",
    status: "Pending",
    availabilityNote: "No published papers yet",
    href: "/publications",
  },
];
