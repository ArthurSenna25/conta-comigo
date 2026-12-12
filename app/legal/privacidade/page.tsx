import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal } from "@/app/legal/documento-legal";

export const metadata: Metadata = {
  title: "Política de Privacidade · Conta Comigo",
  description: "Saiba quais dados o Conta Comigo usa, para que servem e o que acontece se você autorizar o uso da IA.",
};

const lgpd = "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm";
const regulamentoAnpd =
  "https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024";
const direitosAnpd = "https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares";
const termosGemini = "https://aistudio.google.com/docs/terms#data-use-unpaid";
const privacidadeGoogle = "https://policies.google.com/privacy?hl=pt-BR#enforcement";

export default function PaginaPrivacidade() {
  return (
    <DocumentoLegal
      titulo="Política de Privacidade"
      resumo="Quais dados o Conta Comigo usa para prestar o serviço e o que muda se você autorizar o envio de conteúdo à IA."
      outroDocumento={{ href: "/legal/termos", rotulo: "Termos de Uso" }}
    >
      <section>
        <h2>Dados usados para prestar o serviço</h2>
        <p>
          O app usa o e-mail e a sessão para autenticar você, o perfil para configurar seu negócio
          e os lançamentos confirmados para acompanhar receitas, despesas, limite do MEI e DAS.
        </p>
        <p>
          O uso dos dados financeiros necessário para oferecer essas funções tem como base a execução
          do contrato, conforme o art. 7º, V, da LGPD. O app também registra a versão, a finalidade e
          a data dos aceites e mede o uso da IA para controlar limites.
        </p>
      </section>

      <section>
        <h2>Onde os dados ficam e por quanto tempo</h2>
        <p>
          O app usa a Vercel para hospedagem e o Supabase para autenticação e armazenamento de dados
          da conta. Rascunhos ficam temporariamente na página. Só os lançamentos confirmados entram
          no banco de dados. O histórico do chat fica na página durante a conversa.
        </p>
        <p>
          As contas de demonstração são temporárias. Contas com mais de 12 horas ficam elegíveis
          para remoção automática, feita quando novos visitantes entram na demonstração, sem prazo
          garantido de exclusão imediata. Os lançamentos fictícios e os registros de uso da IA
          dessas contas são removidos junto com a conta.
        </p>
        <p>
          A documentação do projeto indica São Paulo para o Supabase. As regiões usadas em produção
          pelo Supabase e pela Vercel ainda não foram confirmadas. O Conta Comigo ainda não definiu
          o prazo máximo de retenção dos comprovantes e dos registros de aceite.
        </p>
      </section>

      <section>
        <h2>Envio opcional à IA</h2>
        <p>
          O uso da IA é opcional. O app registra a autorização para a IA separadamente dos Termos
          de Uso e da leitura desta política. Você pode registrar lançamentos manualmente sem
          autorizar o envio. Quando o tratamento depende de consentimento, a LGPD permite
          revogá-lo a qualquer momento por um meio gratuito e facilitado (art. 8º, § 5º).
          Para pedir acesso, correção ou exclusão dos seus dados, ou revogar um consentimento, escreva para sennaarthur954@gmail.com (veja também a página de <Link href="/contato">contato</Link>). Respondemos em até 15 dias, respeitados os prazos legais aplicáveis.
        </p>
        <p>
          A integração com a API Gemini do Google funciona apenas na conta de demonstração.
          Para sugerir um rascunho, o app envia o texto que você escolheu enviar. Em Foto e Print,
          o app prepara uma cópia da imagem escolhida para envio ao Gemini.
        </p>
        <p>
          Na demonstração, ao tocar em Áudio, o navegador pede acesso ao microfone se for
          necessário. Com a permissão, o app grava por até 30 segundos. Ao parar ou atingir esse
          limite, a gravação válida é enviada automaticamente ao Gemini para sugerir um rascunho.
          O Conta Comigo processa a imagem e o áudio em memória e pode mantê-los ali para uma nova
          tentativa. Ao confirmar, guarda somente os dados do lançamento.
        </p>
        <p>
          No chat, o Gemini recebe uma versão reduzida das perguntas e trechos de fontes públicas.
          O app usa os valores do painel no próprio servidor para montar a resposta.
        </p>
        <p>
          O tratamento pelo Gemini pode ocorrer fora do Brasil. Pelos termos do plano gratuito,
          o Google pode usar o conteúdo enviado, inclusive imagens e gravações, e as respostas
          para desenvolver e melhorar seus produtos. Revisores humanos podem analisar esse
          conteúdo. Use somente exemplos fictícios na demonstração.
        </p>
        <p>
          Não confirmamos os países em que o Gemini processa esse conteúdo. As garantias para
          uma eventual transferência internacional de dados pessoais ainda não foram definidas
          neste protótipo.
        </p>
      </section>

      <section>
        <h2>Seus direitos e como exercê-los</h2>
        <p>
          Você pode confirmar se seus dados pessoais são tratados, pedir acesso e correção, saber
          com quem foram compartilhados, solicitar a eliminação quando cabível e revogar seu
          consentimento. Veja a <a href={direitosAnpd} className="underline">orientação da ANPD sobre
          os direitos previstos na LGPD</a>.
        </p>
        <p>
          Para pedir acesso, correção ou exclusão dos seus dados, ou revogar um consentimento, escreva para sennaarthur954@gmail.com (veja também a página de <Link href="/contato">contato</Link>). Respondemos em até 15 dias, respeitados os prazos legais aplicáveis.
        </p>
        <p>
          Os pedidos são atendidos por Arthur, líder do projeto Conta Comigo.
        </p>
        <p>
          Nesta versão, o app permite excluir cada lançamento. Se o comprovante estiver ligado
          apenas a esse lançamento, o sistema tenta removê-lo automaticamente. Não há funções no app para exportar
          dados, excluir a conta ou revogar o consentimento: esses pedidos são feitos pelo
          canal acima.
        </p>
      </section>

      <section>
        <h2>Fontes</h2>
        <p className="text-t3">Consultadas em <time dateTime="2026-11-30">30/11/2026</time>.</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><a href={lgpd} className="underline">Lei nº 13.709/2018 (LGPD), arts. 7º, 8º, 9º, 18 e 33</a></li>
          <li><a href={regulamentoAnpd} className="underline">Resolução CD/ANPD nº 19/2024</a></li>
          <li><a href={termosGemini} className="underline">Termos da API Gemini para serviços gratuitos</a></li>
          <li><a href={privacidadeGoogle} className="underline">Política de Privacidade do Google e seu processamento internacional</a></li>
        </ul>
      </section>
    </DocumentoLegal>
  );
}
