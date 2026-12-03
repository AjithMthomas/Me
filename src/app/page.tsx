import { Nav } from "@/components/shell/Nav";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { Altimeter } from "@/components/shell/Altimeter";
import { Reticle } from "@/components/shell/Reticle";
import { SuitUp } from "@/components/shell/SuitUp";
import { Hero } from "@/components/sections/Hero";
import { Pilot } from "@/components/sections/Pilot";
import { Hangar } from "@/components/sections/Hangar";
import { PhoneArc } from "@/components/sections/PhoneArc";
import { Cases } from "@/components/sections/Cases";
import { Marks } from "@/components/sections/Marks";
import { Loadout } from "@/components/sections/Loadout";
import { Console } from "@/components/sections/Console";
import { Comms, Footer } from "@/components/sections/Comms";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SmoothScroll />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Pilot />
        <Hangar />
        <PhoneArc />
        <Cases />
        <Marks />
        <Loadout />
        <Console />
        <Comms />
      </main>
      <Footer />
      <Altimeter />
      <Reticle />
      <SuitUp />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
