import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter-tight";
import "@/styles/recovered-reference.css";
import "@/styles/recovery-overrides.css";

export const metadata: Metadata = {
  title: "Landing Two — Reconstruction preview",
  description: "Reconstruction of the public landing page structure; original licensed content and access are not included.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
