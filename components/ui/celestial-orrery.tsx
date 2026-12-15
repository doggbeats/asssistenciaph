import { cn } from "@/lib/cn";

interface CelestialOrreryProps {
  /** Classes extras no contêiner. A camada já é absoluta e decorativa. */
  className?: string;
}

/**
 * Órbita celestial decorativa usada como fundo.
 *
 * A estrutura é a mesma do componente original (glyph-field, orrery-field,
 * orbit/planet), mas sem `<main>` nem altura de tela cheia: como fundo, a
 * camada ocupa o elemento pai, ignora o ponteiro e fica atrás do conteúdo.
 */
export function CelestialOrrery({ className }: CelestialOrreryProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "celestial-orrery pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <div className="glyph-field">
        <div className="glyph-container glyph-1">
          <div className="glyph-part part-1" />
          <div className="glyph-part part-2" />
          <div className="glyph-part part-3" />
        </div>
        <div className="glyph-container glyph-2">
          <div className="glyph-part part-1" />
          <div className="glyph-part part-2" />
        </div>
        <div className="glyph-container glyph-3">
          <div className="glyph-part part-1" />
          <div className="glyph-part part-2" />
          <div className="glyph-part part-3" />
        </div>
      </div>

      <div className="orrery-field">
        <div className="orbit orbit-1">
          <div className="planet" />
        </div>
        <div className="orbit orbit-2">
          <div className="planet" />
        </div>
        <div className="orbit orbit-3">
          <div className="planet" />
        </div>
        <div className="orbit orbit-4">
          <div className="planet" />
        </div>
      </div>
    </div>
  );
}

/** Alias mantendo a API do componente enviado (`import { Component }`). */
export const Component = CelestialOrrery;

export default CelestialOrrery;
