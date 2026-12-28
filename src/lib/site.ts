const rawProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = rawProductionHost
  ? `https://${rawProductionHost}`
  : "https://stillweights.org";

export const SITE_NAME = "Still Weights";
export const SITE_TITLE = "Still Weights | Independent AI Research";
export const SITE_DESCRIPTION =
  "Independent AI research by Aditya Singh exploring what neural network weights reveal about training, representations, and model errors.";
export const ESSAY_PATH = "/research/learning-in-weight-space";
export const AUTHOR_NAME = "Aditya Singh";
export const AUTHOR_HANDLE = "@AdityasLogs";
export const AUTHOR_LINKS = [
  "https://x.com/AdityasLogs",
  "https://www.linkedin.com/in/aditya-singh-b60a04362/",
  "https://github.com/DevDotAadi",
] as const;
