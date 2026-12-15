import { CelestialOrrery } from "@/components/ui/celestial-orrery";
import { WakeGlyph } from "@/components/ui/background-ascii-wake";

/**
 * Fundo do hero.
 *
 * Camadas: brilho ambiente, grade ampla, campo ASCII interativo, órbitas
 * decorativas e vinheta.
 */
export default function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="hero-backdrop pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="hero-ambient" />
      <div className="hero-grid-far" />
      <WakeGlyph className="pointer-events-auto absolute inset-0 text-white/45" />
      <CelestialOrrery />
      <div className="hero-vignette" />
    </div>
  );
}