import { CelestialOrrery } from "@/components/ui/celestial-orrery";

/**
 * Fundo do hero.
 *
 * Camadas estáticas: brilho ambiente, grade ampla, órbitas decorativas e
 * vinheta. Nenhuma camada reage ao ponteiro do mouse.
 */
export default function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="hero-backdrop pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="hero-ambient" />
      <div className="hero-grid-far" />
      <CelestialOrrery />
      <div className="hero-vignette" />
    </div>
  );
}
