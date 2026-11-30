import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BOTAO } from "@/components/botao";
import {
  CHAT_DETERMINISTICO,
  CHAT_GEMINI_25_11,
  CHAT_GEMINI_26_11,
  CHAT_SEM_GEMINI,
  EXTRACAO_24_11,
  EXTRACAO_25_11,
  MODELO,
  POR_MODALIDADE,
  REPOSITORIO,
  TOTAL_CHAT,
  TOTAL_EXTRACAO,
} from "./dados";

export const metadata: Metadata = {
  title: "Avaliação da IA · Conta Comigo",
  description:
    "Como a IA do Conta Comigo foi testada: o que foi avaliado, como se mede o acerto, os resultados documentados e as limitações.",
};

function Cartao({ titulo, fonte, children }: { titulo: string; fonte: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-s1 px-4 py-4">
      <h4 className="text-base font-bold text-t1">{titulo}</h4>
      <div className="mt-2 grid gap-2 text-t2">{children}</div>
      <p className="mt-3 text-sm text-t3">
        Fonte: <code>{fonte}</code>
      </p>
    </div>
  );
}

export default function PaginaAvaliacaoIa() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-3xl px-5 py-2 sm:px-8">
          <Link href="/" prefetch={false} aria-label="Conta Comigo, página inicial" className={BOTAO.fantasma}>
            Conta Comigo
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <article aria-labelledby="titulo-avaliacao">
          <h1 id="titulo-avaliacao" className="text-4xl leading-tight font-bold text-t1 sm:text-5xl">
            Avaliação da IA
          </h1>
          <p className="mt-3 max-w-prose leading-relaxed text-t2">
            Como testamos a IA do Conta Comigo, o que deu certo, o que deu errado e o que ainda não foi medido. Todos
            os testes usam dados fictícios.
          </p>

          <div className="mt-8 grid gap-10 leading-relaxed text-t2 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-t1 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-t1 [&_p+p]:mt-3">
            <section aria-labelledby="titulo-papel">
              <h2 id="titulo-papel">O que a IA faz e o que não faz</h2>
              <ul className="grid list-disc gap-2 pl-5">
                <li>
                  A IA lê um texto, foto, print ou áudio e sugere um rascunho de lançamento. Você confere e confirma
                  antes de salvar.
                </li>
                <li>
                  A IA não calcula imposto. O limite anual do MEI e o DAS são calculados por código determinístico (
                  <code>lib/engine</code>), coberto por testes.
                </li>
                <li>
                  No chat, o modelo escolhe quais trechos das fontes usar. O servidor monta as afirmações legais a
                  partir de arquivos com fonte e data. Sem base nesses arquivos, a resposta manda consultar um contador.
                </li>
                <li>
                  Modelo usado nos testes: <code>{MODELO}</code>, da API Gemini, no plano gratuito.
                </li>
              </ul>
            </section>

            <section aria-labelledby="titulo-como">
              <h2 id="titulo-como">Como foi avaliada</h2>
              <h3>Extração de lançamentos</h3>
              <p className="mt-2">
                {TOTAL_EXTRACAO} entradas sintéticas: {POR_MODALIDADE.foto} fotos de notas e comprovantes,{" "}
                {POR_MODALIDADE.print} prints, {POR_MODALIDADE.audio} áudios e {POR_MODALIDADE.texto} textos. As imagens
                foram geradas offline e os áudios, sintetizados em português do Brasil. O gabarito fixa a referência
                em 24/11/2026.
              </p>
              <p>
                O acerto é medido por campo: tipo, data, valor em centavos, categoria, forma de pagamento, contraparte
                e origem. Campo ausente ou resposta com falha conta zero. A descrição e a confiança não entram no
                percentual.
              </p>
              <h3 className="mt-5">Chat com fontes legais</h3>
              <p className="mt-2">
                {TOTAL_CHAT} perguntas fictícias, cada uma com a resposta esperada, a fundamentação e as fontes. Um
                caso só é aprovado se os trechos e valores esperados aparecem, a lista de fontes é exatamente a
                esperada (uma fonte a mais reprova) e o trecho oficial está no texto devolvido. Perguntas fora da base
                exigem a orientação de consultar um contador e nenhum número inventado.
              </p>
              <p>
                Há dois testes diferentes, e eles não se misturam: o gabarito determinístico, que não chama a IA, e a
                execução real no Gemini.
              </p>
            </section>

            <section aria-labelledby="titulo-resultado">
              <h2 id="titulo-resultado">Resultado documentado</h2>

              <h3>Extração: dois lotes completos, mesmos {TOTAL_EXTRACAO} casos</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Cartao titulo="24/11/2026 · segundo lote completo" fonte="tests/avaliacao-ia/README.md">
                  <p>
                    {EXTRACAO_24_11.validas} de {TOTAL_EXTRACAO} respostas válidas.
                  </p>
                  <p>
                    {EXTRACAO_24_11.camposCorretos} de {EXTRACAO_24_11.camposTotais} campos corretos.
                  </p>
                  <p>
                    Houve {EXTRACAO_24_11.http503} erros HTTP 503 e {EXTRACAO_24_11.timeouts} timeout.
                  </p>
                </Cartao>
                <Cartao
                  titulo="25/11/2026 · lote das 22h32 (Brasília)"
                  fonte="docs/handoff/RELATORIO-25-11-ESTABILIDADE-IA.md"
                >
                  <p>
                    {EXTRACAO_25_11.validas} de {TOTAL_EXTRACAO} respostas válidas.
                  </p>
                  <p>
                    {EXTRACAO_25_11.camposCorretos} de {EXTRACAO_25_11.camposTotais} campos corretos. As{" "}
                    {EXTRACAO_25_11.camposTotais - EXTRACAO_25_11.camposCorretos} divergências foram em fotos (
                    {EXTRACAO_25_11.camposFoto} de {EXTRACAO_25_11.camposFotoTotais} campos corretos).
                  </p>
                  <p>Sem erros 503, 429 ou timeouts nesse lote.</p>
                </Cartao>
              </div>
              <p className="mt-3">
                Os lotes foram feitos em dias e horários diferentes. O relatório de 25/11 observa que isso não permite
                isolar o horário como causa da diferença. O custo registrado foi R$ 0 (plano gratuito).
              </p>

              <h3 className="mt-8">Chat: dois tipos de teste, sem soma</h3>
              <div className="mt-3 grid gap-4">
                <Cartao
                  titulo={`Gabarito determinístico: ${CHAT_DETERMINISTICO.aprovados} de ${CHAT_DETERMINISTICO.total}`}
                  fonte="docs/handoff/RELATORIO-28-11-CHAT-KB-UX.md"
                >
                  <p>
                    Isto não é acerto do modelo. Esse teste não chama a IA: ele aplica a seleção esperada de cada caso
                    e confere o gabarito, as fontes e as regras do servidor.
                  </p>
                </Cartao>
                <Cartao
                  titulo={`Resultado real no Gemini · 25/11/2026: ${CHAT_GEMINI_25_11.aprovados} de ${CHAT_GEMINI_25_11.total} perguntas`}
                  fonte="tests/avaliacao-ia/CHAT.md"
                >
                  <p>
                    Dos dois casos reprovados, um teve HTTP 503 seguido de timeout e o outro citou um trecho a mais,
                    fora da lista exata de fontes. Nenhuma das respostas renderizadas apresentou afirmação legal sem
                    fonte.
                  </p>
                </Cartao>
                <Cartao
                  titulo={`Resultado real no Gemini · 26/11/2026: ${CHAT_GEMINI_26_11.aprovados} de ${CHAT_GEMINI_26_11.total} perguntas de ouro`}
                  fonte="tests/avaliacao-ia/CHAT.md"
                >
                  <p>Medido sobre a versão anterior da base de fontes.</p>
                </Cartao>
              </div>
            </section>

            <section aria-labelledby="titulo-limites">
              <h2 id="titulo-limites">Limitações</h2>
              <ul className="grid list-disc gap-2 pl-5">
                <li>Os testes usam dados, imagens e áudios sintéticos, não documentos de MEIs reais.</li>
                <li>
                  As amostras são pequenas: {TOTAL_EXTRACAO} casos de extração e {TOTAL_CHAT} perguntas de chat.
                </li>
                <li>
                  {CHAT_SEM_GEMINI} dos {TOTAL_CHAT} casos do chat, os mais novos, ainda não foram executados no
                  Gemini. Os resultados reais acima foram medidos em versões anteriores do corpus e da base de fontes.
                </li>
                <li>
                  O plano gratuito teve erros 503, timeouts e cota limitada. A disponibilidade variou entre os lotes.
                </li>
                <li>A latência do fluxo completo até a confirmação do lançamento não foi medida.</li>
                <li>A avaliação do chat não mede a disponibilidade do Supabase nem do endpoint em produção.</li>
              </ul>
            </section>

            <section aria-labelledby="titulo-codigo">
              <h2 id="titulo-codigo">Código e dados</h2>
              <p>
                Os casos, o gabarito e os relatórios estão no repositório público, em <code>tests/avaliacao-ia</code> e{" "}
                <code>docs/handoff</code>.
              </p>
              <p>
                <a href={REPOSITORIO} className={BOTAO.fantasma} rel="noreferrer">
                  Ver o repositório no GitHub
                </a>
              </p>
            </section>

            <p className="font-bold text-t1">Não substitui um contador.</p>
          </div>
        </article>
      </main>
    </div>
  );
}
