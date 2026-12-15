import Link from "next/link";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/ui/Reveal";

const reasons = [
  {
    title: "Atendimento direto",
    description:
      "Você fala com quem desenvolve e executa o serviço, sem intermediários e sem respostas genéricas.",
  },
  {
    title: "Orçamento transparente",
    description:
      "Valores e condições apresentados antes do início. Quando a avaliação é necessária, você sabe o motivo.",
  },
  {
    title: "Soluções sob medida",
    description:
      "Cada negócio tem um processo diferente. A solução é ajustada ao seu dia a dia, não o contrário.",
  },
  {
    title: "Suporte depois da entrega",
    description:
      "Assistência técnica e suporte digital no mesmo lugar, para manter seus equipamentos e sistemas em funcionamento.",
  },
];

export default function WhySection() {
  return (
    <section
      id="diferenciais"
      className="scroll-mt-20 border-t border-line bg-mist py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="06"
            label="POR QUE CODE_PH"
            title="Tecnologia próxima e sem complicação"
            description="Assistência técnica e desenvolvimento de soluções digitais no mesmo atendimento, com linguagem simples e foco no que resolve o seu problema."
          />
        </Reveal>

        <div className="mt-11 grid gap-5 md:grid-cols-2">
          {reasons.map((reason, position) => (
            <Reveal
              key={reason.title}
              className="h-full"
              delay={(position % 2) * 80}
            >
              <article className="flex h-full gap-5 border border-line bg-white p-6 md:p-7">
                <span
                  aria-hidden="true"
                  className="mt-1 inline-block h-2 w-2 shrink-0 bg-neon"
                />
                <div>
                  <h3 className="text-[17.5px] font-semibold leading-snug tracking-tight text-ink">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-neutral-600">
                    {reason.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="mt-9 text-[14.5px] text-neutral-600">
            Quer conversar sobre o seu caso?{" "}
            <Link
              href="/#contato"
              className="font-mono text-[13px] font-semibold text-ink underline decoration-neon decoration-2 underline-offset-4 transition-colors hover:decoration-ink"
            >
              Fale com a CODE_PH
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
