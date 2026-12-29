import type { Metadata } from "next";
import BuildUmassSection from "@/components/BuildUmassSection";

export const metadata: Metadata = {
  title: "Software Developer, BUILD UMass | Adarsh Alex",
};

export default function Page() {
  return (
    <main>
      <BuildUmassSection />
    </main>
  );
}
