import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/ui/Reveal";

const steps = [
  {
    title: "Conversa e diagnóstico",
    description:
      "Entendemos a necessidade, o contexto do negócio e o que já existe antes de propor qualquer solução.",
  },
  {
    title: "Proposta e orçamento",
    description:
      "Escopo, prazo e valor definidos com clareza. Você sabe o que será entregue antes de começar.",
  },
  {
    title: "Desenvolvimento por etapas",
    description:
      "Cada parte é construída e validada com você, reduzindo retrabalho e mantendo o projeto no caminho certo.",
  },
  {
    title: "Entrega e suporte",
    description:
      "Publicação, orientação de uso e suporte após a entrega para a solução continuar funcionando.",
  },
];

export default function ProcessSection() {
  return (
    <section id="processo" className="scroll-mt-20 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="05"
            label="COMO TRABALHAMOS"
            title="Um processo simples, do primeiro contato à entrega"
            description="Sem etapas escondidas: você acompanha o andamento e sabe exatamente o que está sendo feito em cada fase."
          />
        </Reveal>

        <ol className="mt-11 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, position) => (
            <li key={step.title} className="h-full">
              <Reveal className="h-full" delay={(position % 4) * 80}>
                <article className="flex h-full flex-col border border-line bg-white p-6">
                  <span className="tabular font-mono text-[11px] text-neutral-400">
                    {String(position + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold leading-snug tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-neutral-600">
                    {step.description}
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
