import { EditorialHeader } from "@/components/EditorialHeader";
import { HeroDepthSection } from "@/components/HeroDepthSection";
import { ManifestoSection } from "@/components/ManifestoSection";
import { WovenLabelsSection } from "@/components/WovenLabelsSection";
import { ThermalReceiptSection } from "@/components/ThermalReceiptSection";
import { SpecSheetSection } from "@/components/SpecSheetSection";
import { HangtagFooterSection } from "@/components/HangtagFooterSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#090909]">
      <EditorialHeader />
      <main>
        {/* Sticky Hero anchored in z-0 */}
        <HeroDepthSection />

        {/* Curtain Stack rising above the Sticky Hero in z-10 */}
        <div className="relative z-10">
          <ManifestoSection />
          <WovenLabelsSection />
          <ThermalReceiptSection />
          <SpecSheetSection />
          <HangtagFooterSection />
        </div>
      </main>
    </div>
  );
}
