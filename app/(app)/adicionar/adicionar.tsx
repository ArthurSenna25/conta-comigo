"use client";

import { Camera, Check, Image as ImagemIcone, Mic, PenLine, Square, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from "react";
import { BOTAO } from "@/components/botao";
import { AvisoIaDemo, ehRecusaSomenteDemo, SaidasIaSomenteDemo } from "@/components/demo/ia-demo";
import { EstadoErro } from "@/components/estado-erro";
import { AUDIO_MAX_BYTES, IMAGEM_MAX_BYTES } from "@/lib/contracts";
import { AUDIO_IA_DEMO_MAX_BYTES, IMAGEM_IA_DEMO_MAX_BYTES, TEXTO_IA_DEMO_MAX } from "@/lib/security/demo";
import { RODAPE_FLUXO, useFluxo } from "@/app/(app)/fluxo-lancamento";
import { DURACAO_MAX_MS, ErroGravacao, gravarAudio, MSG_GRAVACAO_FALHOU, MSG_SAIU_DO_APP, vigiarSegundoPlano, type Gravacao } from "./gravador";
import { ErroImagem, MSG_IMAGEM_ILEGIVEL, prepararImagem } from "./imagem";
import { lerNaIa, podeEnviarTexto, type EntradaIa, type EntradaMidia } from "./leitura";

const MANUAL = "/conferir?modo=manual";
const TEXTO_MAX = 2000; // IngestRequest

/** `semAudio`: o áudio nem chegou a ir (microfone negado ou indisponível, gravação curta): a saída é escrever. */
type Falha = { status?: number; mensagem: string; semAudio?: boolean };
type Modo = EntradaIa["kind"];
/** `midia` = a imagem ou o áudio já pronto que falhou: "Tentar de novo" reenvia ele, não o texto. */
type Etapa =
  | { tipo: "escrever"; falha?: Falha; midia?: EntradaMidia; aviso?: string }
  | { tipo: "lendo"; modo: Modo }
  | { tipo: "erro"; codigo: "503" | "429"; midia?: EntradaMidia };
type Microfone = { tipo: "parado" } | { tipo: "pedindo" } | { tipo: "gravando"; inicio: number };

/** /adicionar com texto, foto, print e áudio (04 § /adicionar e § Estado Lendo). */
export function Adicionar({ demo }: { demo: boolean }) {
  const router = useRouter();
  const [, despachar] = useFluxo();
  const [texto, setTexto] = useState("");
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "escrever" });
  const [colouLongo, setColouLongo] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const foto = useRef<HTMLInputElement>(null);
  const print = useRef<HTMLInputElement>(null);
  const leitura = useRef<AbortController | null>(null);
  const gravacao = useRef<Gravacao | null>(null);
  /** Pedido do microfone ainda sem resposta: abortado por foto, print, texto ou saída da tela. */
  const pedidoMic = useRef<AbortController | null>(null);
  /** Ouvintes de segundo plano da gravação em curso (pedido pendente ou gravando). */
  const vigia = useRef<(() => void) | null>(null);
  const montado = useRef(false);
  const [microfone, setMicrofone] = useState<Microfone>({ tipo: "parado" });
  const [agora, setAgora] = useState(0);

  // saiu da tela: a resposta não pode mais navegar por cima do usuário, e o microfone desliga
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
      leitura.current?.abort();
      vigia.current?.();
      pedidoMic.current?.abort();
      gravacao.current?.cancelar();
    };
  }, []);

  // só o relógio da tela; quem para a gravação em 30 s é o gravador
  useEffect(() => {
    if (microfone.tipo !== "gravando") return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [microfone.tipo]);

  /** Um envio por vez. `obter` prepara a entrada (a imagem passa pelo canvas) já com a tela "lendo". */
  async function enviar(modo: Modo, obter: () => EntradaIa | Promise<EntradaIa>) {
    if (leitura.current) return;
    // escolheu foto/print ou enviou texto com o microfone pedido ou gravando: o áudio desiste
    if (pedidoMic.current) {
      pedidoMic.current.abort();
      pedidoMic.current = null;
      setMicrofone({ tipo: "parado" });
    }
    vigia.current?.();
    vigia.current = null;
    gravacao.current?.cancelar();
    const controle = new AbortController();
    leitura.current = controle;
    setEtapa({ tipo: "lendo", modo });
    try {
      let entrada: EntradaIa;
      try {
        entrada = await obter();
      } catch (e) {
        if (!controle.signal.aborted) setEtapa({ tipo: "escrever", falha: { mensagem: e instanceof ErroImagem ? e.message : MSG_IMAGEM_ILEGIVEL } });
        return;
      }
      if (controle.signal.aborted) return;
      const r = await lerNaIa(entrada, controle);
      if (!r) return;
      const midia = entrada.kind === "texto" ? undefined : entrada;
      if (r.tipo === "rascunhos") {
        despachar({ tipo: "guardar", rascunhos: r.rascunhos });
        router.push("/conferir");
      } else if (r.tipo === "erro") {
        setEtapa({ tipo: "erro", codigo: r.codigo, midia });
      } else {
        setEtapa({ tipo: "escrever", falha: { status: r.status, mensagem: r.mensagem }, midia });
      }
    } finally {
      if (leitura.current === controle) leitura.current = null;
    }
  }

  function enviarTexto() {
    if (podeEnviarTexto(texto)) void enviar("texto", () => ({ kind: "texto", texto }));
  }

  // a imagem vai à IA e é descartada: não passa para /conferir nem para a confirmação
  const limiteImagem = demo ? Math.min(IMAGEM_IA_DEMO_MAX_BYTES, IMAGEM_MAX_BYTES) : IMAGEM_MAX_BYTES;
  function escolherImagem(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // escolher a mesma imagem de novo também dispara
    if (arquivo) void enviar("imagem", async () => ({ kind: "imagem", arquivo: await prepararImagem(arquivo, limiteImagem) }));
  }

  // o áudio vai à IA em memória e é descartado: nunca é gravado
  const limiteAudio = demo ? Math.min(AUDIO_IA_DEMO_MAX_BYTES, AUDIO_MAX_BYTES) : AUDIO_MAX_BYTES;
  /** Liga a gravação; "Parar e enviar" (ou os 30 s do gravador) entrega o arquivo, "Cancelar" descarta. */
  async function gravar() {
    if (microfone.tipo !== "parado" || leitura.current) return;
    setEtapa({ tipo: "escrever" });
    setMicrofone({ tipo: "pedindo" });
    const pedido = new AbortController();
    pedidoMic.current = pedido;
    // home, outro app, tela bloqueada: descarta (nada vai à IA) e solta o microfone; o iPhone seguia gravando
    const limparVigia = vigiarSegundoPlano(document, window, () => {
      limparVigia();
      pedido.abort();
      if (pedidoMic.current === pedido) pedidoMic.current = null;
      gravacao.current?.cancelar();
      gravacao.current = null;
      setMicrofone({ tipo: "parado" });
      setEtapa({ tipo: "escrever", aviso: MSG_SAIU_DO_APP });
    });
    vigia.current = limparVigia;
    let arquivo: File | null = null;
    try {
      const g = await gravarAudio({ maxBytes: limiteAudio, signal: pedido.signal });
      pedidoMic.current = null;
      gravacao.current = g;
      const inicio = Date.now();
      setAgora(inicio);
      setMicrofone({ tipo: "gravando", inicio });
      arquivo = await g.resultado;
    } catch (e) {
      // abortado: outra leitura (ou a saída da tela) já tomou conta da etapa e do microfone
      if (pedido.signal.aborted) return;
      const mensagem = e instanceof ErroGravacao ? e.message : MSG_GRAVACAO_FALHOU;
      if (montado.current) setEtapa({ tipo: "escrever", falha: { mensagem, semAudio: true } });
    } finally {
      limparVigia();
      if (vigia.current === limparVigia) vigia.current = null;
      if (pedidoMic.current === pedido) pedidoMic.current = null;
      if (!pedido.signal.aborted) {
        gravacao.current = null;
        if (montado.current) setMicrofone({ tipo: "parado" });
      }
    }
    const audio = arquivo;
    if (audio && montado.current) void enviar("audio", () => ({ kind: "audio", arquivo: audio }));
  }

  function tentarDeNovo(midia?: EntradaMidia) {
    if (midia) void enviar(midia.kind, () => midia);
    else enviarTexto();
  }

  function preencherNaMao() {
    leitura.current?.abort();
    leitura.current = null;
    router.push(MANUAL);
  }

  if (microfone.tipo === "gravando") {
    return (
      <TelaGravando
        decorrido={Math.min(DURACAO_MAX_MS, Math.max(0, agora - microfone.inicio))}
        onCancelar={() => gravacao.current?.cancelar()}
        onParar={() => gravacao.current?.parar()}
      />
    );
  }
  if (etapa.tipo === "lendo") return <Lendo modo={etapa.modo} onManual={preencherNaMao} />;
  if (etapa.tipo === "erro") {
    const { midia } = etapa;
    return (
      <main className="mx-auto w-full max-w-[480px] px-5 pt-[18px] pb-10">
        {etapa.codigo === "503" ? (
          <EstadoErro
            tipo="503"
            hrefManual={MANUAL}
            onTentarDeNovo={() => tentarDeNovo(midia)}
            garantia={GARANTIA[midia?.kind ?? "texto"]}
          />
        ) : (
          <EstadoErro tipo="429" hrefManual={MANUAL} />
        )}
      </main>
    );
  }

  const liberado = podeEnviarTexto(texto);
  const limite = demo ? TEXTO_IA_DEMO_MAX : TEXTO_MAX;
  const encurtado = colouLongo && texto.length >= limite;
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-5 px-5 pt-[18px] pb-6">
        <header className="flex flex-col gap-2">
          <h1 className="num text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em] text-balance">O que entrou ou saiu?</h1>
          <p className="text-base text-t2 text-pretty">Mande do jeito mais fácil. A IA monta um rascunho e você confere.</p>
        </header>

        <div className="grid grid-cols-4 gap-2">
          <OpcaoImagem rotulo="Foto" descricao="Tirar foto da nota ou do comprovante" Icone={Camera} entrada={foto} demo={demo} />
          <OpcaoAudio pedindo={microfone.tipo === "pedindo"} onClick={() => void gravar()} demo={demo} />
          <OpcaoImagem rotulo="Print" descricao="Escolher print ou imagem da galeria" Icone={ImagemIcone} entrada={print} demo={demo} />
          <button type="button" onClick={() => campo.current?.focus()} className={`${OPCAO} text-t1 active:scale-97`}>
            <PenLine aria-hidden="true" size={30} className="text-acc-ink" />
            Escrever
          </button>
          {/* Fora da tela, não `display:none`: o click() programático em input oculto falha em navegadores antigos do iOS. */}
          <input ref={foto} type="file" accept="image/*" capture="environment" onChange={escolherImagem} tabIndex={-1} aria-hidden="true" className="sr-only" />
          <input ref={print} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={escolherImagem} tabIndex={-1} aria-hidden="true" className="sr-only" />
        </div>
        <p id="aviso-audio" className="-mt-2 text-[15px] text-t2 text-pretty">{AVISO_AUDIO_ANTES}</p>
        <EstadoGravacao microfone={microfone} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="texto-adicionar" className="text-sm font-semibold text-t2">
            Ou escreva do seu jeito
          </label>
          <textarea
            ref={campo}
            id="texto-adicionar"
            rows={3}
            maxLength={limite}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              // o aviso vale só para o texto recém-colado; qualquer outra edição o encerra
              if ((e.nativeEvent as InputEvent).inputType !== "insertFromPaste") setColouLongo(false);
            }}
            onPaste={(e) => {
              const { selectionStart, selectionEnd } = e.currentTarget;
              const livre = limite - (texto.length - (selectionEnd - selectionStart));
              setColouLongo(e.clipboardData.getData("text").length > livre);
            }}
            placeholder="recebi 120 do corte da Maria hoje"
            aria-describedby={[demo && "aviso-ia-demo", etapa.falha && "falha-adicionar"].filter(Boolean).join(" ") || undefined}
            className="resize-none rounded-2xl border border-line-strong bg-s2 px-4 py-3 text-[17px] leading-[1.45] text-t1 placeholder:text-t3 focus:border-ring focus:shadow-[0_0_0_4px_var(--ring-halo)] focus:outline-none"
          />
          {encurtado && (
            <p role="status" className="text-sm text-t2">
              O texto passou do limite e foi encurtado para {limite} caracteres. Confira se o final ficou de fora.
            </p>
          )}
          <AvisoIaDemo demo={demo} id="aviso-ia-demo" midia />
        </div>

        {etapa.aviso && (
          <p role="status" className="rounded-2xl border border-line bg-card-solid px-4 py-3 text-[15px] text-t2 text-pretty">
            {etapa.aviso}
          </p>
        )}

        {etapa.falha && (
          <AvisoFalha
            falha={etapa.falha}
            onTentar={() => tentarDeNovo(etapa.midia)}
            podeTentar={Boolean(etapa.midia) || liberado}
            onEscrever={() => campo.current?.focus()}
          />
        )}

        <p className="flex items-start gap-3 rounded-2xl border border-line bg-card-solid px-4 py-3 text-[15px] text-t2 text-pretty">
          <FioMini />
          A IA só rascunha. Quem calcula limite e DAS é o app, e nada entra sem você confirmar.
        </p>
      </div>

      <footer className={RODAPE_FLUXO}>
        <button
          type="button"
          disabled={!liberado}
          onClick={enviarTexto}
          className={`${BOTAO.primario} h-14 w-full rounded-2xl text-[17px]`}
        >
          Enviar para a IA
        </button>
        {/* Cada link no tamanho do texto: em 360px "Preencher na mão" não cabia na meia coluna e quebrava. */}
        <div className="flex justify-between gap-2">
          <Link href="/painel" className={`${BOTAO.fantasma} px-4 text-t2`}>
            Cancelar
          </Link>
          <Link href={MANUAL} className={`${BOTAO.fantasma} px-4`}>
            Preencher na mão
          </Link>
        </div>
      </footer>
    </main>
  );
}

const OPCAO =
  "relative flex aspect-[.82] flex-col items-center justify-center gap-2 rounded-[20px] border border-line-strong bg-card-solid " +
  "text-[15px] font-semibold transition-transform duration-150 ease-[var(--ease-cc)]";

/** Foto e Print: o botão abre o seletor nativo (câmera ou galeria). Na demo, o leitor de tela ouve o aviso da IA. */
function OpcaoImagem({ rotulo, descricao, Icone, entrada, demo }: {
  rotulo: string;
  descricao: string;
  Icone: LucideIcon;
  entrada: RefObject<HTMLInputElement | null>;
  demo: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => entrada.current?.click()}
      aria-label={descricao}
      aria-describedby={demo ? "aviso-ia-demo" : undefined}
      className={`${OPCAO} text-t1 active:scale-97`}
    >
      <Icone aria-hidden="true" size={30} className="text-acc-ink" />
      {rotulo}
    </button>
  );
}

const GARANTIA: Record<Modo, string> = {
  texto: "O que você escreveu continua aqui",
  imagem: "A imagem continua aqui",
  audio: "O áudio continua aqui",
};

/** Tempo decorrido em m:ss (a gravação vai até 0:30). */
export const relogio = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const AVISO_AUDIO_ANTES = "Grave até 30 s. Ao parar, o áudio vai para a IA do Google (plano gratuito).";
export const AVISO_AUDIO_DURANTE = "Ao parar ou aos 30 s, o áudio é enviado à IA. Nada é salvo antes de você confirmar.";

/** Áudio: liga a gravação. Gravando, a tela inteira vira TelaGravando. */
function OpcaoAudio({ pedindo, onClick, demo }: { pedindo: boolean; onClick: () => void; demo: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pedindo}
      aria-label="Gravar áudio de até 30 segundos"
      aria-describedby={demo ? "aviso-audio aviso-ia-demo" : "aviso-audio"}
      className={`${OPCAO} text-t1 active:scale-97 disabled:text-t3`}
    >
      <Mic aria-hidden="true" size={30} className="text-acc-ink" />
      Áudio
    </button>
  );
}

/** Pedindo o microfone: anunciado ao leitor de tela. Gravando, o estado fica na TelaGravando. */
function EstadoGravacao({ microfone }: { microfone: Microfone }) {
  return (
    <p role="status" className={microfone.tipo === "pedindo" ? "-mt-2 text-[15px] text-t2" : "sr-only"}>
      {microfone.tipo === "pedindo" && "Pedindo acesso ao microfone…"}
    </p>
  );
}

/** Alturas das barras (%): sino, as do meio mais altas. */
const BARRAS = Array.from({ length: 25 }, (_, i) => Math.round(22 + 78 * Math.exp(-(((i - 12) / 6) ** 2))));

/**
 * Gravando: ponto e "Gravando", tempo decorrido, onda em CSS e Cancelar / Parar e enviar.
 * O estado anunciado é fixo; o relógio não é lido a cada segundo. Com movimento reduzido, a onda fica parada (globals.css).
 */
export function TelaGravando({ decorrido, onCancelar, onParar }: { decorrido: number; onCancelar: () => void; onParar: () => void }) {
  const parar = useRef<HTMLButtonElement>(null);
  // o botão Áudio sumiu com a troca de tela: o foco vai para a ação principal
  useEffect(() => parar.current?.focus(), []);
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 pt-[18px] pb-6 text-center">
        <p role="status" className="flex items-center gap-2 text-sm font-semibold text-err">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-err motion-safe:animate-pulse" />
          Gravando<span className="sr-only">, até 30 segundos</span>
        </p>
        <p className="num text-[56px] leading-none font-extrabold text-t1">{relogio(decorrido)}</p>
        <p className="max-w-[34ch] text-[15px] text-t2 text-pretty">{AVISO_AUDIO_DURANTE}</p>
        <div aria-hidden="true" className="flex h-20 items-center gap-1.5">
          {BARRAS.map((altura, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-acc"
              style={{
                height: `${altura}%`,
                animation: `cc-wave ${0.9 + (i % 4) * 0.15}s ease-in-out ${-(i * 0.07).toFixed(2)}s infinite`,
              }}
            />
          ))}
        </div>
        <p className="max-w-[30ch] text-base text-warn text-pretty">
          Fale o valor, o que foi e de quem. Ex.: “recebi 350 de uma escova progressiva”.
        </p>
      </div>
      <footer className={RODAPE_FLUXO}>
        <div className="flex gap-3">
          <button type="button" onClick={onCancelar} aria-label="Cancelar a gravação sem enviar" className={`${BOTAO.secundario} flex-1`}>
            Cancelar
          </button>
          <button
            ref={parar}
            type="button"
            onClick={onParar}
            aria-label="Parar a gravação e enviar"
            className={`${BOTAO.primario} flex-1`}
          >
            <Square aria-hidden="true" size={16} fill="currentColor" />
            Parar e enviar
          </button>
        </div>
      </footer>
    </main>
  );
}

/** Falha que não é 429/503: mensagem da rota e o caminho que resolve. "Preencher na mão" fica no rodapé. */
export function AvisoFalha({ falha, onTentar, podeTentar, onEscrever }: {
  falha: Falha;
  onTentar: () => void;
  podeTentar: boolean;
  onEscrever?: () => void;
}) {
  return (
    <div
      id="falha-adicionar"
      role="alert"
      className="flex flex-col gap-2 rounded-2xl border px-4 py-3"
      style={{ background: "color-mix(in oklch, var(--err) 10%, var(--s1))", borderColor: "color-mix(in oklch, var(--err) 50%, transparent)" }}
    >
      <p className="text-[15px] font-semibold text-t1 text-pretty">{falha.mensagem}</p>
      {ehRecusaSomenteDemo(falha) ? (
        <SaidasIaSomenteDemo hrefManual={MANUAL} />
      ) : falha.semAudio ? (
        <button type="button" onClick={onEscrever} className={`${BOTAO.fantasma} self-start`}>
          Escrever
        </button>
      ) : falha.status === 401 ? (
        <Link href="/entrar?next=%2Fadicionar" className={`${BOTAO.fantasma} self-start`}>
          Entrar novamente
        </Link>
      ) : falha.status === 403 ? (
        <>
          <p className="text-sm text-t2">Confira o consentimento para uso da IA.</p>
          <Link href="/consentimento" className={`${BOTAO.fantasma} self-start`}>
            Conferir consentimento
          </Link>
        </>
      ) : (
        <button type="button" onClick={onTentar} disabled={!podeTentar} className={`${BOTAO.fantasma} self-start disabled:text-t3`}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

const LENDO: Record<Modo, string> = {
  texto: "Lendo o que você escreveu…",
  imagem: "Lendo a sua imagem…",
  audio: "Ouvindo o seu áudio…",
};

/** Estado Lendo (04): o tempo é o real da resposta, sem atraso simulado. */
function Lendo({ modo, onManual }: { modo: Modo; onManual: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-6 px-5 pt-[18px] pb-10" aria-busy="true">
      <header role="status" className="flex flex-col gap-2">
        <h1 className="num text-[28px] leading-[1.15] font-extrabold tracking-[-0.02em]">
          {LENDO[modo]}
        </h1>
        <p className="text-base text-t2">Isso leva poucos segundos. Nada foi salvo ainda.</p>
      </header>
      <div aria-hidden="true" className="relative flex flex-col gap-3 overflow-hidden rounded-[20px] border border-line bg-card-solid p-5">
        <span className="block h-3.5 w-2/5 rounded-md bg-s3" />
        <span className="block h-10 w-3/4 rounded-md bg-s3" />
        <span className="block h-3.5 w-1/2 rounded-md bg-s3" />
        <span
          className="absolute inset-y-0 left-0 w-2/5 bg-[linear-gradient(90deg,transparent,oklch(0.97_0.02_255/0.08),transparent)]"
          style={{ animation: "cc-scan 1.6s ease-in-out infinite" }}
        />
      </div>
      <ul className="flex flex-col gap-3 text-[15px]">
        <li className="flex items-center gap-3 text-t1">
          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-ok text-on-ok">
            <Check size={14} strokeWidth={3} />
          </span>
          Recebido
        </li>
        <li className="flex items-center gap-3 text-t1">
          <span aria-hidden="true" className="size-6 rounded-full border-2 border-acc border-r-transparent" style={{ animation: "cc-spin .8s linear infinite" }} />
          Procurando valor, data e tipo
        </li>
        <li className="flex items-center gap-3 text-t3">
          <span aria-hidden="true" className="size-6 rounded-full border-2 border-dashed border-line-strong" />
          Montando o rascunho para você conferir
        </li>
      </ul>
      <button type="button" onClick={onManual} className={`${BOTAO.fantasma} self-start`}>
        Prefiro preencher na mão
      </button>
    </main>
  );
}

/** Fio mini decorativo da nota (sem número: aqui não há faturamento para mostrar). */
function FioMini() {
  return (
    <svg aria-hidden="true" viewBox="0 0 44 12" className="mt-1.5 h-3 w-11 shrink-0">
      <line x1={0} y1={6} x2={44} y2={6} strokeWidth={2} strokeLinecap="round" style={{ stroke: "var(--track)" }} />
      <line x1={0} y1={6} x2={20} y2={6} strokeWidth={2} strokeLinecap="round" style={{ stroke: "var(--ok)" }} />
      <circle cx={20} cy={6} r={3} style={{ fill: "var(--ok)" }} />
    </svg>
  );
}
