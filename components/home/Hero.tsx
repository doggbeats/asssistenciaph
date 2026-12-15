import Link from "next/link";
import HeroBackdrop from "@/components/home/HeroBackdrop";
import { brand } from "@/data/site";
import {
  countTotalServices,
  serviceCategories,
} from "@/data/services";

const stats = [
  { value: String(serviceCategories.length).padStart(2, "0"), label: "categorias" },
  { value: String(countTotalServices()), label: "serviços listados" },
  { value: "Tempo real", label: "estimativa do orçamento" },
  { value: "WhatsApp", label: "envio direto da solicitação" },
];

const businessSolutions = [
  {
    name: "Criação de sites",
    description: "sites institucionais, profissionais e páginas de vendas.",
  },
  {
    name: "Desenvolvimento de aplicações",
    description:
      "aplicações web personalizadas para atender às necessidades do seu negócio.",
  },
  {
    name: "Sistemas de gestão",
    description: "controle de estoque, vendas e processos comerciais.",
  },
  {
    name: "Catálogos e lojas digitais",
    description: "apresentação de produtos e integração com WhatsApp.",
  },
  {
    name: "Sistemas de agendamento",
    description: "organização de horários e atendimentos.",
  },
  {
    name: "Inteligência artificial",
    description:
      "integração de IA em aplicações, assistentes virtuais, automação de atendimento e otimização de processos.",
  },
  {
    name: "Automação de processos",
    description: "soluções para reduzir tarefas manuais e melhorar a produtividade.",
  },
  {
    name: "Assistência técnica",
    description:
      "diagnóstico, manutenção e suporte para computadores, notebooks e celulares.",
  },
];

const enter = (delay: number) => ({ animationDelay: `${delay}ms` });

export default function Hero() {

  return (
    <section id="inicio" className="relative scroll-mt-20 overflow-hidden bg-ink text-white">
      <HeroBackdrop />

      <div className="relative mx-auto max-w-6xl px-5 pt-16 md:pt-24 lg:pt-28">
        <div className="max-w-4xl">
          <div className="min-w-0">
            <p
              className="hero-enter flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500"
              style={enter(0)}
            >
              <span aria-hidden="true" className="inline-block h-[7px] w-[7px] bg-neon" />
              {brand.subtitle}
            </p>

            <div className="hero-enter mt-7" style={enter(60)}>
              <h1 className="inline-block font-mono text-[52px] font-bold leading-none tracking-tight transition-transform duration-700 ease-in-out hover:rotate-[360deg] sm:text-[64px] md:text-[86px]">
                CODE<span className="text-neon">_</span>PH
              </h1>
            </div>

            <p
              className="hero-enter mt-8 text-[22px] font-medium leading-snug tracking-tight text-neutral-200 md:text-[30px]"
              style={enter(130)}
            >
              {brand.tagline}
            </p>

            <p
              className="hero-enter mt-5 max-w-xl text-[16px] leading-relaxed text-neutral-400 md:text-[17px]"
              style={enter(200)}
            >
              Desenvolvemos sites, aplicações web, sistemas personalizados e soluções com
              inteligência artificial para empresas e profissionais que desejam modernizar
              seus negócios, automatizar processos e melhorar resultados. Também oferecemos
              assistência técnica para computadores, notebooks e celulares.
            </p>

            <p
              className="hero-enter mt-7 font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500"
              style={enter(260)}
            >
              Nossas soluções
            </p>
            <ul className="hero-enter mt-3 grid max-w-2xl gap-2.5 sm:grid-cols-2" style={enter(310)}>
              {businessSolutions.map((item) => (
                <li
                  key={item.name}
                  className="flex items-start gap-2.5 text-[14.5px] leading-snug text-neutral-300"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[7px] inline-block h-1.5 w-1.5 shrink-0 bg-neon"
                  />
                  <span>
                    <span className="font-medium text-white">{item.name}:</span>{" "}
                    {item.description}
                  </span>
                </li>
              ))}
            </ul>

            <div className="hero-enter mt-10 flex flex-col gap-3 sm:flex-row" style={enter(370)}>
              <Link
                href="/orcamento"
                className="budget-btn inline-flex h-13 items-center justify-center bg-neon px-7 text-[15px] font-semibold text-white hover:bg-neon-deep"
              >
                Montar orçamento
              </Link>
              <Link
                href="/#servicos"
                className="inline-flex h-13 items-center justify-center border border-ink-line px-7 text-[15px] font-medium text-white transition-colors hover:border-neutral-600 hover:bg-white/5"
              >
                Conhecer serviços
              </Link>
            </div>
          </div>

        </div>

        <div
          className="hero-enter mt-14 flex flex-wrap gap-x-12 gap-y-6 border-t border-ink-line pt-7 pb-10 md:mt-16 md:pb-12"
          style={enter(480)}
        >
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="tabular font-mono text-[21px] font-semibold leading-none text-white">
                {stat.value}
              </p>
              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
