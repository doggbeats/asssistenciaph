export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://asssistenciaph.vercel.app"
).replace(/\/$/, "");

export const siteDescription =
  "Desenvolvemos sites, aplicações web, sistemas personalizados e soluções com inteligência artificial. Também oferecemos assistência técnica para computadores, notebooks e celulares.";

export const socialImage = {
  url: "/Code_ph_assistencia.jpg",
  width: 1280,
  height: 627,
  alt: "CODE_PH — Assistência Técnica & Soluções Digitais",
};

export const brand = {
  name: "CODE_PH",
  legalName: "CODE_PH – Assistência Técnica & Soluções Digitais",
  subtitle: "ASSISTÊNCIA TÉCNICA & SOLUÇÕES DIGITAIS",
  tagline:
    "Tecnologia para simplificar o seu dia a dia e impulsionar o seu negócio.",
  audience: "Atendimento para pessoas e empresas.",
};

export const navLinks = [
  { href: "/#inicio", label: "Início" },
  { href: "/#solucoes", label: "Soluções" },
  { href: "/#servicos", label: "Assistência" },
  { href: "/#projetos", label: "Projetos" },
  {
    href: "https://portifolio-cyber.vercel.app/",
    label: "Portfólio",
    external: true,
    highlight: true,
  },
  { href: "/#contato", label: "Contato" },
] as const;

export const sectionIndex = {
  solucoes: "02",
  servicos: "03",
  projetos: "04",
  processo: "05",
  diferenciais: "06",
  orcamento: "07",
  contato: "08",
};

export const social = {
  instagram: {
    label: "@code_ph_sd",
    url: "https://www.instagram.com/code_ph_sd/",
  },
};
