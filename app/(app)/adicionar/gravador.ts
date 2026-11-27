// Gravação do áudio no cliente antes de POST /api/ingest. O áudio fica só em memória: vai à IA e é descartado,
// nunca é gravado (lib/contracts AudioArquivo). O servidor (lib/ai/midia.ts) confere o contêiner.

/** Em ordem de preferência. iPhone/Safari só grava audio/mp4: nunca assumir webm. */
export const TIPOS_AUDIO = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"] as const;
export const DURACAO_MAX_MS = 30_000;
/** Menos que isso não tem um lançamento falado ("recebi 120 do corte"): não vale a chamada à IA. */
export const DURACAO_MIN_MS = 1_000;
/** Voz em 64 kbit/s: 30 s ≈ 240 KB, longe do teto da demo (1 MB) e do contrato (2 MB). */
const BITS_POR_SEGUNDO = 64_000;

/** Erro com mensagem pronta para a tela. */
export class ErroGravacao extends Error {}

export const MSG_MIC_INDISPONIVEL = "Este navegador não grava áudio. Escreva o que entrou ou saiu.";
export const MSG_MIC_NEGADO = "O microfone não foi liberado. Libere nas configurações do navegador ou escreva o que entrou ou saiu.";
export const MSG_AUDIO_CURTO = "A gravação ficou curta demais. Grave de novo falando o valor e o que foi.";
export const MSG_AUDIO_GRANDE = "O áudio ficou grande demais. Grave uma mensagem mais curta ou escreva.";
export const MSG_GRAVACAO_FALHOU = "A gravação falhou. Tente de novo ou escreva o que entrou ou saiu.";

/** Primeiro tipo de TIPOS_AUDIO que o navegador grava; `null` = sem gravação. */
export function escolherTipoAudio(): string | null {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return null;
  return TIPOS_AUDIO.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

export type Gravacao = {
  /** Para e entrega o arquivo em `resultado`. */
  parar(): void;
  /** Para sem entregar (saiu da tela): `resultado` vira null. Libera o microfone na hora. */
  cancelar(): void;
  /** File pronto para a IA, `null` se cancelado; rejeita com ErroGravacao (curta, vazia, grande, falha). */
  resultado: Promise<File | null>;
};

async function pedirMicrofone(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    const negado = e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError");
    throw new ErroGravacao(negado ? MSG_MIC_NEGADO : MSG_MIC_INDISPONIVEL);
  }
}

/**
 * Pede o microfone e começa a gravar; para sozinho em `maxMs`. Toda saída (parar, cancelar, erro) libera as faixas.
 * `signal` abortado enquanto a permissão está pendente: ao chegar, as faixas param e nada grava (rejeita com AbortError).
 */
export async function gravarAudio({ maxBytes, maxMs = DURACAO_MAX_MS, signal }: { maxBytes: number; maxMs?: number; signal?: AbortSignal }): Promise<Gravacao> {
  const tipo = escolherTipoAudio();
  if (!tipo || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) throw new ErroGravacao(MSG_MIC_INDISPONIVEL);
  const stream = await pedirMicrofone();
  const liberar = () => stream.getTracks().forEach((t) => t.stop());
  if (signal?.aborted) {
    liberar();
    throw new DOMException("Pedido do microfone cancelado", "AbortError");
  }

  let gravador: MediaRecorder;
  try {
    gravador = new MediaRecorder(stream, { mimeType: tipo, audioBitsPerSecond: BITS_POR_SEGUNDO });
  } catch {
    liberar();
    throw new ErroGravacao(MSG_MIC_INDISPONIVEL);
  }

  const partes: Blob[] = [];
  let cancelado = false;
  let inicio = 0;
  const parar = () => {
    if (gravador.state !== "inactive") gravador.stop();
  };
  const limite = setTimeout(parar, maxMs);

  const resultado = new Promise<File | null>((resolver, rejeitar) => {
    const encerrar = () => {
      clearTimeout(limite);
      liberar();
    };
    gravador.ondataavailable = (e) => {
      if (e.data.size > 0) partes.push(e.data);
    };
    gravador.onerror = () => {
      encerrar();
      rejeitar(new ErroGravacao(MSG_GRAVACAO_FALHOU));
    };
    gravador.onstop = () => {
      encerrar();
      if (cancelado) return resolver(null);
      // tipo base: o parâmetro de codec não é parte do contrato (o servidor também o tiraria)
      const base = tipo.split(";")[0];
      const blob = new Blob(partes, { type: base });
      if (blob.size === 0 || Date.now() - inicio < DURACAO_MIN_MS) return rejeitar(new ErroGravacao(MSG_AUDIO_CURTO));
      if (blob.size > maxBytes) return rejeitar(new ErroGravacao(MSG_AUDIO_GRANDE));
      resolver(new File([blob], "audio", { type: base }));
    };
  });
  // quem só cancela não lê `resultado`: sem rejeição solta
  resultado.catch(() => {});

  try {
    gravador.start();
  } catch {
    clearTimeout(limite);
    liberar();
    throw new ErroGravacao(MSG_MIC_INDISPONIVEL);
  }
  inicio = Date.now();

  return {
    parar,
    cancelar() {
      cancelado = true;
      clearTimeout(limite);
      liberar();
      parar();
    },
    resultado,
  };
}

export const MSG_SAIU_DO_APP = "Gravação cancelada porque você saiu do app.";

/**
 * Chama `aoEsconder` quando a página vai para segundo plano (home, troca de app, tela bloqueada: `visibilitychange`
 * com `hidden`) ou é descarregada/guardada no bfcache (`pagehide`). Sem isso o iPhone segue gravando em segundo plano.
 * Devolve a limpeza que remove os dois ouvintes.
 */
export function vigiarSegundoPlano(
  alvoDoc: EventTarget & { readonly visibilityState: DocumentVisibilityState },
  alvoJanela: EventTarget,
  aoEsconder: () => void,
): () => void {
  const aoMudar = () => {
    if (alvoDoc.visibilityState === "hidden") aoEsconder();
  };
  alvoDoc.addEventListener("visibilitychange", aoMudar);
  alvoJanela.addEventListener("pagehide", aoEsconder);
  return () => {
    alvoDoc.removeEventListener("visibilitychange", aoMudar);
    alvoJanela.removeEventListener("pagehide", aoEsconder);
  };
}
