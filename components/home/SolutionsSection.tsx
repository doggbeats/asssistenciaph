import Link from "next/link";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { digitalSolutions } from "@/data/solutions";

export default function SolutionsSection() {
  return (
    <section
      id="solucoes"
      className="scroll-mt-20 border-b border-line bg-mist py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="02"
            label="SOLUÇÕES DIGITAIS"
            title="Soluções digitais para o seu negócio"
            description="Sites, aplicações e sistemas sob medida para empresas e profissionais que desejam modernizar seus negócios, automatizar processos e melhorar resultados."
          />
        </Reveal>

        <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {digitalSolutions.map((solution, position) => (
            <Reveal
              key={solution.id}
              className="h-full"
              delay={(position % 3) * 80}
            >
              <article className="flex h-full flex-col border border-line bg-white p-6 transition-colors hover:border-ink">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-neutral-400">
                    Solução {String(position + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden="true" className="h-[7px] w-[7px] bg-neon" />
                </div>
                <h3 className="mt-5 text-[18px] font-semibold leading-snug tracking-tight text-ink">
                  {solution.name}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-neutral-600">
                  {solution.summary}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14.5px] text-neutral-600">
            <span>Precisa de algo diferente?</span>
            <Link
              href="/orcamento"
              className="font-mono text-[13px] font-semibold text-ink underline decoration-neon decoration-2 underline-offset-4 transition-colors hover:decoration-ink"
            >
              Monte seu orçamento
            </Link>
            <Link
              href="/#servicos"
              className="font-mono text-[13px] font-semibold text-ink underline decoration-neon decoration-2 underline-offset-4 transition-colors hover:decoration-ink"
            >
              Ver serviços e preços
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
