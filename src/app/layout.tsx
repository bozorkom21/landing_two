import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter-tight";
import "./globals.css";
import "./reference-geometry.css";

// Recovery workspace metadata, not original metadata.
export const metadata: Metadata = {
  title: "Landing Two — Recovery",
  description: "Production source recovery workspace",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
