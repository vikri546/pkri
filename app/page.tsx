import { Anton, Caveat } from "next/font/google";
import { HeroSection } from "./hero-section";
import { Navbar } from "./navbar";
import { TechSection } from "./tech-section";
import { WorkSection } from "./work-section";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
});

const caveat = Caveat({
  weight: "600",
  subsets: ["latin"],
});

export default function Home() {
  return (
    <main>
      <HeroSection fontClassName={anton.className} />
      <WorkSection fontClassName={anton.className} />
      <TechSection
        fontClassName={anton.className}
        signatureFontClassName={caveat.className}
      />
      <Navbar />
    </main>
  );
}
