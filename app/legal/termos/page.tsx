import type { Metadata } from "next";
import { DocumentoLegal } from "@/app/legal/documento-legal";

export const metadata: Metadata = {
  title: "Termos de Uso · Conta Comigo",
  description: "Entenda como funciona o Conta Comigo, quais são os limites da ferramenta e como usar a demonstração.",
  robots: { index: false, follow: true },
};

export default function PaginaTermos() {
  return (
    <DocumentoLegal
      titulo="Termos de Uso"
      resumo="Condições de uso do Conta Comigo, uma ferramenta para organizar as receitas e despesas do seu MEI."
      outroDocumento={{ href: "/legal/privacidade", rotulo: "Política de Privacidade" }}
    >
      <section>
        <h2>O que o Conta Comigo faz</h2>
        <p>
          O app ajuda a registrar entradas e saídas e a acompanhar o limite anual do MEI e o DAS.
          A ferramenta é de apoio à organização financeira. Para orientação sobre o seu caso, consulte
          um contador. O app não emite notas ou guias nem entrega declarações.
        </p>
      </section>

      <section>
        <h2>Confira antes de salvar</h2>
        <p>
          Na conta de demonstração, a API Gemini do Google, no plano gratuito, sugere rascunhos
          a partir dos textos que você envia e ajuda a responder as perguntas do chat. Nas opções
          Foto, Print e Áudio, o Gemini usa a imagem escolhida ou a gravação para sugerir um
          rascunho.
        </p>
        <p>
          A IA pode interpretar o conteúdo errado. Confira o valor, a data, o tipo e a categoria
          antes de confirmar o lançamento. Os cálculos do app dependem dos dados que você registra.
        </p>
      </section>

      <section>
        <h2>Uso da demonstração</h2>
        <p>
          Cada visitante que toca em “Ver demonstração” recebe uma conta própria e temporária,
          com dados fictícios. Os lançamentos criados ficam só nessa conta e não aparecem para
          outros visitantes. Ao tocar em “Sair”, a sessão é encerrada, mas a conta não é apagada
          na hora. Use somente exemplos fictícios na digitação manual, no chat,
          nas fotos, nos prints e nos áudios. Ao gravar, dite um lançamento de exemplo. Evite
          captar a fala de outras pessoas e mantenha documentos reais e dados pessoais ou
          confidenciais fora da demonstração.
        </p>
      </section>

      <section>
        <h2>Privacidade e uso opcional de IA</h2>
        <p>
          Estes Termos tratam do uso do serviço. A Política de Privacidade explica como os dados
          são tratados. A autorização para enviar conteúdo ao provedor de IA
          é opcional e específica. Ela não é exigida para registrar um lançamento manual.
        </p>
        <p>
          Para pedir acesso, correção ou exclusão dos seus dados, ou revogar um consentimento, escreva para privacidade@contacomigo.com.br. Respondemos em até 15 dias, respeitados os prazos legais aplicáveis.
        </p>
      </section>
    </DocumentoLegal>
  );
}
