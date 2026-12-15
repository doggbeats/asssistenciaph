import type { Metadata } from "next";
import Block from "@/components/ui/hexui-hero-3";

export const metadata: Metadata = {
  title: "Demonstração do template",
  robots: { index: false, follow: false },
};

export default function Demo() {
  return <Block />;
}
