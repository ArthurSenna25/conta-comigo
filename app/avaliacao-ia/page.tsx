import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BOTAO } from "@/components/botao";
import {
  AUDIOS_29_11,
  AVISO_DEMO,
  CAMPOS_EXTRACAO,
  CHAT_28_11,
  CHAT_DETERMINISTICO,
  CHAT_GEMINI_25_11,
  CHAT_GEMINI_26_11,
  CONSOLIDADO,
  EXTRACAO_24_11_13H16,
  EXTRACAO_24_11_13H49,
  EXTRACAO_25_11,
  FONTES,
  IMAGENS_29_11,
  MIDIAS_29_11_HTTP200,
  MODELO,
  percentual,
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
          <p className="mt-4 rounded-lg border border-line bg-s1 px-4 py-3 font-bold text-t1">{AVISO_DEMO}</p>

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
                execução real no Gemini. Na seção de resultados, o teste automatizado aparece num bloco próprio, no
                fim, e nunca entra na soma das avaliações com IA real.
              </p>
            </section>

            <section aria-labelledby="titulo-resultado">
              <h2 id="titulo-resultado">Resultado documentado</h2>

              <p className="rounded-lg border border-line bg-s1 px-4 py-3 font-bold text-t1">
                Todas as avaliações abaixo foram rodadas localmente. Avaliação local não é a mesma coisa que a validação
                integrada no celular.
              </p>

              <h3 className="mt-8">Extração com IA real, 24 e 25/11/2026: três rodadas distintas</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Cartao titulo="Rodada das 13h16" fonte={FONTES.historico24}>
                  <p>
                    {EXTRACAO_24_11_13H16.validas}/{TOTAL_EXTRACAO} respostas válidas.
                  </p>
                  <p>
                    {EXTRACAO_24_11_13H16.camposCorretos}/{CAMPOS_EXTRACAO} campos corretos.
                  </p>
                </Cartao>
                <Cartao titulo="Rodada das 13h49" fonte={FONTES.historico24}>
                  <p>
                    {EXTRACAO_24_11_13H49.validas}/{TOTAL_EXTRACAO} respostas válidas.
                  </p>
                  <p>
                    {EXTRACAO_24_11_13H49.camposCorretos}/{CAMPOS_EXTRACAO} campos corretos (
                    {percentual(EXTRACAO_24_11_13H49.camposCorretos, CAMPOS_EXTRACAO)}).
                  </p>
                  <p>
                    {EXTRACAO_24_11_13H49.tentativas} tentativas, {EXTRACAO_24_11_13H49.retries} retries,{" "}
                    {EXTRACAO_24_11_13H49.http503} respostas 503, {EXTRACAO_24_11_13H49.http429} respostas 429 e{" "}
                    {EXTRACAO_24_11_13H49.timeouts} timeouts.
                  </p>
                </Cartao>
                <Cartao titulo="25/11 · rodada das 22h32" fonte={FONTES.estabilidade25}>
                  <p>
                    {EXTRACAO_25_11.validas}/{TOTAL_EXTRACAO} respostas válidas.
                  </p>
                  <p>
                    {EXTRACAO_25_11.camposCorretos}/{CAMPOS_EXTRACAO} campos corretos (
                    {percentual(EXTRACAO_25_11.camposCorretos, CAMPOS_EXTRACAO)}).
                  </p>
                  <p>Sem retries, respostas 503, respostas 429 ou timeouts.</p>
                </Cartao>
              </div>
              <p className="mt-3">
                São execuções separadas, com horários de Brasília diferentes. Os números de uma não substituem os das
                outras.
              </p>

              <h3 className="mt-8">Chat com IA real, histórico de 25 e 26/11/2026</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Cartao titulo="25/11 · lote completo" fonte={FONTES.chatHistorico}>
                  <p>
                    {CHAT_GEMINI_25_11.aprovados}/{CHAT_GEMINI_25_11.total} perguntas aprovadas, com o corpus daquela
                    data.
                  </p>
                  <p>
                    Dos casos reprovados, um teve HTTP 503 seguido de timeout e outro citou um trecho a mais, fora da
                    lista exata de fontes.
                  </p>
                </Cartao>
                <Cartao titulo="26/11 · perguntas de ouro" fonte={FONTES.chatHistorico}>
                  <p>
                    {CHAT_GEMINI_26_11.aprovados}/{CHAT_GEMINI_26_11.total} perguntas aprovadas:{" "}
                    {CHAT_GEMINI_26_11.chamadasHttp200} chamadas HTTP 200 e {CHAT_GEMINI_26_11.respostasLocais} resposta
                    local, sem chamada ao Gemini.
                  </p>
                  <p>Medido sobre a revisão anterior da base de fontes. Não soma com o lote de 25/11.</p>
                </Cartao>
              </div>

              <h3 className="mt-8">Avaliações finais com IA real, 28 e 29/11/2026</h3>
              <div className="mt-3 grid gap-4">
                <Cartao titulo="Chat · 28/11, após o PR #56" fonte={FONTES.chat28}>
                  <p>
                    {CHAT_28_11.aprovados}/{CHAT_28_11.total} casos aprovados: {CHAT_28_11.http200} chamadas HTTP 200
                    ao Gemini e {CHAT_28_11.deterministicas} resposta determinística, sem chamada externa.
                  </p>
                  <p>
                    {CHAT_28_11.fontesIncorretas} fontes incorretas em {CHAT_28_11.citacoes} citações conferidas.
                  </p>
                </Cartao>
                <Cartao titulo="Mídias · 29/11" fonte={FONTES.midias29}>
                  <p>
                    Imagens: {IMAGENS_29_11.aprovados}/{IMAGENS_29_11.total} casos, {IMAGENS_29_11.campos}/
                    {IMAGENS_29_11.campos} campos.
                  </p>
                  <p>
                    Áudios: {AUDIOS_29_11.aprovados}/{AUDIOS_29_11.total} casos, {AUDIOS_29_11.campos}/
                    {AUDIOS_29_11.campos} campos.
                  </p>
                  <p>{MIDIAS_29_11_HTTP200} respostas HTTP 200.</p>
                </Cartao>
                <Cartao titulo="Consolidado das avaliações finais" fonte={FONTES.consolidado}>
                  <p>
                    {CONSOLIDADO.aprovados}/{CONSOLIDADO.total} casos aprovados, sendo {CONSOLIDADO.chamadasReais}{" "}
                    chamadas reais e {CONSOLIDADO.deterministicas} resposta determinística.
                  </p>
                  <p>
                    {CONSOLIDADO.campos}/{CONSOLIDADO.campos} campos de extração (imagens e áudios). O chat não tem
                    métrica por campo.
                  </p>
                  <p>Zero retries, zero respostas 429, zero respostas 503 e zero timeouts.</p>
                </Cartao>
              </div>

              <h3 className="mt-8">Teste automatizado do chat, sem IA</h3>
              <div className="mt-3 grid gap-4">
                <Cartao
                  titulo={`Gabarito determinístico: ${CHAT_DETERMINISTICO.aprovados}/${CHAT_DETERMINISTICO.total} casos`}
                  fonte={`${FONTES.chatKbUx28} e ${FONTES.testeChat}`}
                >
                  <p>
                    Isto é um teste automatizado, não acerto do modelo. Ele não chama a IA: aplica a seleção esperada
                    de cada caso e confere o gabarito, as fontes e as regras do servidor. Não entra em nenhuma soma
                    das avaliações com IA real acima.
                  </p>
                </Cartao>
              </div>
            </section>

            <section aria-labelledby="titulo-limites">
              <h2 id="titulo-limites">Limitações</h2>
              <ul className="grid list-disc gap-2 pl-5">
                <li>{AVISO_DEMO}</li>
                <li>
                  “Respostas válidas” e “campos corretos” são contagens separadas. Resposta válida é o caso que
                  terminou com sucesso; campos corretos conta, campo a campo, os valores iguais ao gabarito, e falhas
                  contam zero.
                </li>
                <li>Os testes usam dados, imagens e áudios sintéticos, não documentos de MEIs reais.</li>
                <li>
                  As amostras são pequenas. O conjunto tem {TOTAL_EXTRACAO} casos de extração e {TOTAL_CHAT} perguntas
                  de chat. As avaliações finais usaram {IMAGENS_29_11.total} imagens, {AUDIOS_29_11.total} áudios e{" "}
                  {CHAT_28_11.total} perguntas de chat.
                </li>
                <li>
                  As avaliações foram locais, chamando o provedor de IA diretamente. Elas não substituem a validação
                  integrada no celular: permissões, captura, envio pela interface e a API publicada têm verificação
                  própria.
                </li>
                <li>
                  Os resultados do chat de 25 e 26/11 foram medidos em versões anteriores do corpus e da base de
                  fontes. Só a avaliação de 28/11 usa a base posterior ao PR #56.
                </li>
                <li>
                  Na rodada das 13h49 de 24/11 houve respostas 503 e timeouts. Nas avaliações finais de 28 e 29/11 não
                  houve, e isso vale só para essas amostras.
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
