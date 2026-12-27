import { LandingHeader } from "@/components/layout/landing-header";
import { PreviewSections } from "@/features/landing/preview-sections";
import { LandingFooter } from "@/components/layout/landing-footer";

export default function Home() {
  return (
    <>
      <LandingHeader />
      <main id="top" className="landing-main">
        <PreviewSections />
      </main>
      <LandingFooter />
    </>
  );
}
