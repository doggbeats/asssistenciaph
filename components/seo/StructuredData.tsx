import { brand, siteDescription, siteUrl, social } from "@/data/site";
import { digitalSolutions } from "@/data/solutions";
import { onlyDigits } from "@/lib/format";

const assistanceServices = [
  "Assistência técnica para computadores",
  "Manutenção de notebooks",
  "Assistência técnica para celulares",
];

export default function StructuredData() {
  const phone = onlyDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "");

  const business = {
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#business`,
    name: brand.name,
    legalName: brand.legalName,
    description: siteDescription,
    url: siteUrl,
    logo: `${siteUrl}/logo.jpg`,
    image: `${siteUrl}/Code_ph_assistencia.jpg`,
    ...(phone ? { telephone: `+${phone}` } : {}),
    priceRange: "$$",
    areaServed: { "@type": "Country", name: "Brasil" },
    knowsLanguage: "pt-BR",
    sameAs: [social.instagram.url],
    knowsAbout: [
      ...digitalSolutions.map((solution) => solution.name),
      ...assistanceServices,
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Soluções digitais e assistência técnica",
      itemListElement: [
        ...digitalSolutions.map((solution, position) => ({
          "@type": "Offer",
          position: position + 1,
          itemOffered: {
            "@type": "Service",
            name: solution.name,
            description: solution.summary,
          },
        })),
        ...assistanceServices.map((name, position) => ({
          "@type": "Offer",
          position: digitalSolutions.length + position + 1,
          itemOffered: { "@type": "Service", name },
        })),
      ],
    },
  };

  const website = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: brand.name,
    description: siteDescription,
    inLanguage: "pt-BR",
    publisher: { "@id": `${siteUrl}/#business` },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [business, website],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
