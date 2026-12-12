import type { Metadata } from "next";
import { JsonLd } from "./(marketing)/json-ld";
import { Landing } from "./(marketing)/landing";

export const metadata: Metadata = {
  title: "Conta Comigo · Assistente de papelada para MEI",
  alternates: { canonical: "/" },
  description:
    "Escreva ou mande foto, print ou áudio do que entrou ou saiu e a IA monta o rascunho (na demonstração). Você confere, e o app calcula seu limite anual do MEI e o DAS.",
};

export default function Home() {
  return (
    <>
      <JsonLd />
      <Landing />
    </>
  );
}
