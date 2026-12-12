import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal } from "@/app/legal/documento-legal";

export const metadata: Metadata = {
  title: "Contato · Conta Comigo",
  description: "Como falar com o Conta Comigo e como pedir acesso, correção ou exclusão dos seus dados (LGPD).",
  alternates: { canonical: "/contato" },
};

const EMAIL = "sennaarthur954@gmail.com";

export default function PaginaContato() {
  return (
    <DocumentoLegal
      titulo="Contato"
      resumo="Dúvidas sobre o projeto ou pedidos sobre os seus dados."
      outroDocumento={{ href: "/legal/privacidade", rotulo: "Política de Privacidade" }}
    >
      <section>
        <h2>Fale com a gente</h2>
        <p>
          Escreva para <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. Não há formulário nem chat de
          atendimento: é um e-mail direto.
        </p>
      </section>

      <section>
        <h2>Pedir exclusão dos seus dados (LGPD)</h2>
        <p>
          Envie um e-mail para o endereço acima com o assunto “Exclusão de dados”, usando o mesmo
          e-mail da sua conta. Informe se também quer acesso ou correção. Respondemos em até 15 dias,
          respeitados os prazos legais aplicáveis. Ainda não há botão de exclusão dentro do app.
        </p>
        <p>
          Detalhes sobre quais dados são usados estão na <Link href="/legal/privacidade">Política de Privacidade</Link>.
        </p>
      </section>
    </DocumentoLegal>
  );
}
