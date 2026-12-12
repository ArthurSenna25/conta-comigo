import type { Metadata } from "next";
import { JsonLd } from "./(marketing)/json-ld";
import { Landing } from "./(marketing)/landing";
import { DESCRICAO } from "./(marketing)/seo";

export const metadata: Metadata = {
  title: "Conta Comigo · Assistente de papelada para MEI",
  alternates: { canonical: "/" },
  description: DESCRICAO,
};

export default function Home() {
  return (
    <>
      <JsonLd />
      <Landing />
    </>
  );
}
