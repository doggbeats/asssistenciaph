import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import AssistantWidget from "@/components/assistant/AssistantWidget";
import CookieConsent from "@/components/privacy/CookieConsent";
import StructuredData from "@/components/seo/StructuredData";
import { brand, siteDescription, siteUrl, socialImage } from "@/data/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CODE_PH — Assistência Técnica & Soluções Digitais",
    template: "%s | CODE_PH",
  },
  description: siteDescription,
  applicationName: brand.name,
  keywords: [
    "assistência técnica",
    "formatação de computador",
    "manutenção de notebook",
    "assistência de celular",
    "criação de sites",
    "desenvolvimento de aplicações web",
    "sistemas personalizados",
    "sistema de gestão",
    "catálogo digital",
    "sistema de agendamento",
    "inteligência artificial",
    "automação de processos",
    "sites e sistemas",
    "CODE_PH",
  ],
  authors: [{ name: brand.name, url: siteUrl }],
  creator: brand.name,
  publisher: brand.legalName,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "CODE_PH — Assistência Técnica & Soluções Digitais",
    description: siteDescription,
    url: "/",
    siteName: brand.name,
    locale: "pt_BR",
    type: "website",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "CODE_PH — Assistência Técnica & Soluções Digitais",
    description: siteDescription,
    images: [socialImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <StructuredData />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AssistantWidget />
        <CookieConsent />
      </body>
    </html>
  );
}
