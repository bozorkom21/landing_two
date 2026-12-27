import type { PreviewItem, SectionDefinition } from "./types";

// TODO: inferred from build — section identities are based on observed DOM IDs.
// Exact order, copy, data schemas and original product details were not recovered.
export const sections: SectionDefinition[] = [
  { id: "top", label: "Overview" },
  { id: "proof", label: "Examples" },
  { id: "cast", label: "Creators" },
  { id: "formats", label: "Formats" },
  { id: "clips", label: "Video previews" },
  { id: "inside", label: "Contents" },
  { id: "ways", label: "Workflow" },
  { id: "cost", label: "Costs" },
  { id: "earn", label: "Applications" },
  { id: "faq", label: "FAQ" },
  { id: "unlock", label: "Access" },
];

export const sampleFormats: PreviewItem[] = [
  { id: "demo", title: "Product demonstration", description: "Original demonstration placeholder." },
  { id: "story", title: "Storytelling", description: "Original narrative placeholder." },
  { id: "review", title: "Product review", description: "Original review placeholder." },
];

export const samplePrompt = "Create a short original product demonstration. Show the product clearly, describe a verified feature, and finish with a simple call to action.";
