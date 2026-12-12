import { PERGUNTAS } from "./seguranca-e-perguntas";

const SITE_URL = "https://conta-comigo-tau.vercel.app";

// Só fatos que a página já afirma: sem avaliação, sem preço, sem oferta.
const dados = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Conta Comigo",
      url: SITE_URL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "pt-BR",
      description:
        "Assistente de papelada para MEI: a IA monta o rascunho do lançamento a partir de texto, foto, print ou áudio, você confirma e o código do app calcula o limite anual do MEI e o DAS.",
    },
    {
      "@type": "Organization",
      name: "Conta Comigo",
      url: SITE_URL,
      sameAs: ["https://github.com/ArthurSenna25/conta-comigo"],
    },
    {
      "@type": "FAQPage",
      mainEntity: PERGUNTAS.map(([pergunta, resposta]) => ({
        "@type": "Question",
        name: pergunta,
        acceptedAnswer: { "@type": "Answer", text: resposta },
      })),
    },
  ],
};

const BARRA = String.fromCharCode(92);

/** "<" vira barra+u003c: nenhum texto consegue fechar a tag <script>. */
export function serializarJsonLd(valor: unknown): string {
  return JSON.stringify(valor).replaceAll("<", `${BARRA}u003c`);
}

export function JsonLd() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(dados) }} />;
}
