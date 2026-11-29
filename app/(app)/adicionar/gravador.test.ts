import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DURACAO_MAX_MS,
  ErroGravacao,
  escolherTipoAudio,
  gravarAudio,
  MSG_AUDIO_CURTO,
  MSG_AUDIO_GRANDE,
  MSG_GRAVACAO_FALHOU,
  MSG_MIC_INDISPONIVEL,
  MSG_MIC_NEGADO,
  vigiarSegundoPlano,
} from "./gravador";
import { lerNaIa } from "./leitura";
import { mockIngest } from "@/lib/contracts/mocks";

/** MediaRecorder simulado: entrega `bytes` num único dataavailable ao parar, como sem timeslice. */
class RecorderFalso {
  static suportados = new Set<string>();
  static bytes = 2_000;
  static ultimo: RecorderFalso | undefined;
  static isTypeSupported = (tipo: string) => RecorderFalso.suportados.has(tipo);
  state: "inactive" | "recording" = "inactive";
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(readonly stream: unknown, readonly opcoes: { mimeType: string; audioBitsPerSecond: number }) {
    RecorderFalso.ultimo = this;
  }
  start() {
    this.state = "recording";
  }
  stop() {
    if (this.state === "inactive") return;
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob([new Uint8Array(RecorderFalso.bytes)], { type: this.opcoes.mimeType }) });
    this.onstop?.();
  }
}

const faixa = () => ({ stop: vi.fn() });
let faixas: ReturnType<typeof faixa>[];
let getUserMedia: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers();
  RecorderFalso.suportados = new Set(["audio/webm;codecs=opus", "audio/mp4", "audio/webm"]);
  RecorderFalso.bytes = 2_000;
  RecorderFalso.ultimo = undefined;
  faixas = [faixa()];
  getUserMedia = vi.fn(async () => ({ getTracks: () => faixas }));
  vi.stubGlobal("MediaRecorder", RecorderFalso);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const microfoneLiberado = () => faixas.every((f) => f.stop.mock.calls.length > 0);

describe("escolherTipoAudio: ordem webm/opus, mp4 (iPhone), webm", () => {
  it.each([
    [["audio/webm;codecs=opus", "audio/mp4", "audio/webm"], "audio/webm;codecs=opus"],
    [["audio/mp4"], "audio/mp4"],
    [["audio/mp4", "audio/webm"], "audio/mp4"],
    [["audio/webm"], "audio/webm"],
    [[], null],
  ])("suportados %j → %s", (suportados, esperado) => {
    RecorderFalso.suportados = new Set(suportados);
    expect(escolherTipoAudio()).toBe(esperado);
  });

  it("sem MediaRecorder: null", () => {
    vi.stubGlobal("MediaRecorder", undefined);
    expect(escolherTipoAudio()).toBeNull();
  });
});

describe("gravarAudio", () => {
  it("grava no tipo escolhido e para sozinho em 30 s, liberando o microfone", async () => {
    RecorderFalso.suportados = new Set(["audio/mp4"]); // Safari/iPhone
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    expect(RecorderFalso.ultimo?.opcoes.mimeType).toBe("audio/mp4");
    expect(RecorderFalso.ultimo?.state).toBe("recording");
    vi.advanceTimersByTime(DURACAO_MAX_MS - 1);
    expect(RecorderFalso.ultimo?.state).toBe("recording");
    vi.advanceTimersByTime(1);
    const arquivo = await g.resultado;
    expect(arquivo).toBeInstanceOf(File);
    expect(arquivo?.type).toBe("audio/mp4");
    expect(arquivo?.size).toBe(2_000);
    expect(microfoneLiberado()).toBe(true);
  });

  it("parar manual depois de 1 s: File com o tipo base, sem o parâmetro de codec", async () => {
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(3_000);
    g.parar();
    const arquivo = await g.resultado;
    expect(arquivo?.type).toBe("audio/webm");
    expect(microfoneLiberado()).toBe(true);
  });

  it("gravação curta (< 1 s) não envia e libera o microfone", async () => {
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(500);
    g.parar();
    await expect(g.resultado).rejects.toThrow(MSG_AUDIO_CURTO);
    expect(microfoneLiberado()).toBe(true);
  });

  it("gravação vazia não envia", async () => {
    RecorderFalso.bytes = 0;
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(5_000);
    g.parar();
    await expect(g.resultado).rejects.toThrow(MSG_AUDIO_CURTO);
  });

  it("acima do limite (ex.: teto da demo): erro claro, sem arquivo", async () => {
    RecorderFalso.bytes = 1_001;
    const g = await gravarAudio({ maxBytes: 1_000 });
    vi.advanceTimersByTime(5_000);
    g.parar();
    await expect(g.resultado).rejects.toThrow(MSG_AUDIO_GRANDE);
    expect(microfoneLiberado()).toBe(true);
  });

  it("cancelar (sair da tela): devolve null e libera o microfone na hora", async () => {
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(5_000);
    g.cancelar();
    expect(microfoneLiberado()).toBe(true);
    expect(await g.resultado).toBeNull();
  });

  it("erro do gravador: falha e libera o microfone", async () => {
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    RecorderFalso.ultimo?.onerror?.();
    await expect(g.resultado).rejects.toThrow(MSG_GRAVACAO_FALHOU);
    expect(microfoneLiberado()).toBe(true);
  });

  it("permissão negada: mensagem própria e nenhum gravador criado", async () => {
    getUserMedia.mockRejectedValue(new DOMException("negado", "NotAllowedError"));
    const erro = await gravarAudio({ maxBytes: 1_000_000 }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroGravacao);
    expect((erro as ErroGravacao).message).toBe(MSG_MIC_NEGADO);
    expect(RecorderFalso.ultimo).toBeUndefined();
  });

  it.each([
    ["sem MediaRecorder", () => vi.stubGlobal("MediaRecorder", undefined)],
    ["sem getUserMedia", () => vi.stubGlobal("navigator", {})],
    ["nenhum tipo suportado", () => { RecorderFalso.suportados = new Set(); }],
  ])("%s: indisponível, sem pedir o microfone", async (_nome, preparar) => {
    preparar();
    await expect(gravarAudio({ maxBytes: 1_000_000 })).rejects.toThrow(MSG_MIC_INDISPONIVEL);
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("permissão chega depois de outra leitura começar: para as faixas, nenhum gravador, etapa intocada", async () => {
    // Arrange: o navegador segura o pedido do microfone (diálogo de permissão aberto)
    let liberarPermissao!: () => void;
    getUserMedia.mockImplementation(
      () => new Promise((resolver) => { liberarPermissao = () => resolver({ getTracks: () => faixas }); }),
    );
    const f = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(mockIngest), { status: 200 }));
    vi.stubGlobal("fetch", f);
    const pedido = new AbortController();
    const gravando = gravarAudio({ maxBytes: 1_000_000, signal: pedido.signal });
    const desfecho = gravando.catch((e: unknown) => e);

    // Act: antes da permissão, o usuário envia texto (o /adicionar aborta o pedido e começa a leitura)
    pedido.abort();
    await lerNaIa({ kind: "texto", texto: "recebi 120 do corte" }, new AbortController());
    liberarPermissao();
    const erro = await desfecho;

    // Assert: só a leitura de texto foi à IA; o microfone foi solto e nada gravou
    expect(f).toHaveBeenCalledTimes(1);
    expect((f.mock.calls[0][1]?.body as FormData).get("kind")).toBe("texto");
    expect(erro).toBeInstanceOf(DOMException);
    expect((erro as DOMException).name).toBe("AbortError");
    expect(microfoneLiberado()).toBe(true);
    expect(RecorderFalso.ultimo).toBeUndefined();
  });

  it("start() que lança: indisponível e libera o microfone", async () => {
    vi.spyOn(RecorderFalso.prototype, "start").mockImplementation(() => {
      throw new DOMException("x", "NotSupportedError");
    });
    await expect(gravarAudio({ maxBytes: 1_000_000 })).rejects.toThrow(MSG_MIC_INDISPONIVEL);
    expect(microfoneLiberado()).toBe(true);
  });
});

/** O que a tela faz com o resultado: File → lerNaIa(kind=audio); null (Cancelar) → nada vai à IA. */
describe("fluxo da tela de gravação (fetch simulado, sem Gemini)", () => {
  const enviarSeHouver = async (resultado: Promise<File | null>) => {
    const arquivo = await resultado;
    if (arquivo) await lerNaIa({ kind: "audio", arquivo }, new AbortController());
  };

  it("Cancelar: libera o microfone, descarta o áudio e não chama a IA", async () => {
    const f = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", f);
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(6_000);
    g.cancelar();
    expect(microfoneLiberado()).toBe(true);
    await enviarSeHouver(g.resultado);
    expect(f).not.toHaveBeenCalled();
  });

  it("Parar e enviar: POST /api/ingest com kind=audio e o arquivo gravado", async () => {
    const f = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(mockIngest), { status: 200 }));
    vi.stubGlobal("fetch", f);
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(6_000);
    g.parar();
    await enviarSeHouver(g.resultado);
    expect(microfoneLiberado()).toBe(true);
    expect(f.mock.calls[0][0]).toBe("/api/ingest");
    const fd = f.mock.calls[0][1]?.body as FormData;
    expect(fd.get("kind")).toBe("audio");
    expect((fd.get("arquivo") as File).type).toBe("audio/webm");
  });
});

/** Saída para segundo plano (defeito do iPhone: o microfone seguia aceso). EventTarget de verdade, sem DOM. */
describe("vigiarSegundoPlano", () => {
  const alvos = () => {
    const doc = Object.assign(new EventTarget(), { visibilityState: "visible" as DocumentVisibilityState });
    const janela = new EventTarget();
    const esconder = () => {
      doc.visibilityState = "hidden";
      doc.dispatchEvent(new Event("visibilitychange"));
    };
    return { doc, janela, esconder };
  };

  it("visibilitychange com hidden: cancela a gravação, libera o microfone, nada vai à IA", async () => {
    const f = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", f);
    const { doc, janela, esconder } = alvos();
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vi.advanceTimersByTime(5_000);
    vigiarSegundoPlano(doc, janela, () => g.cancelar());
    esconder();
    expect(microfoneLiberado()).toBe(true);
    expect(await g.resultado).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });

  it("pagehide (inclui bfcache): idem", async () => {
    const { doc, janela } = alvos();
    const g = await gravarAudio({ maxBytes: 1_000_000 });
    vigiarSegundoPlano(doc, janela, () => g.cancelar());
    janela.dispatchEvent(new Event("pagehide"));
    expect(microfoneLiberado()).toBe(true);
    expect(await g.resultado).toBeNull();
  });

  it("visibilitychange com visible: não cancela", () => {
    const { doc, janela } = alvos();
    const aoEsconder = vi.fn();
    vigiarSegundoPlano(doc, janela, aoEsconder);
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(aoEsconder).not.toHaveBeenCalled();
  });

  it("depois da limpeza, os eventos não fazem nada", () => {
    const { doc, janela, esconder } = alvos();
    const aoEsconder = vi.fn();
    vigiarSegundoPlano(doc, janela, aoEsconder)();
    esconder();
    janela.dispatchEvent(new Event("pagehide"));
    expect(aoEsconder).not.toHaveBeenCalled();
  });

  it("pedido do microfone pendente: esconder aborta e a permissão tardia só para as faixas", async () => {
    let liberarPermissao!: () => void;
    getUserMedia.mockImplementation(
      () => new Promise((resolver) => { liberarPermissao = () => resolver({ getTracks: () => faixas }); }),
    );
    const { doc, janela, esconder } = alvos();
    const pedido = new AbortController();
    const desfecho = gravarAudio({ maxBytes: 1_000_000, signal: pedido.signal }).catch((e: unknown) => e);
    vigiarSegundoPlano(doc, janela, () => pedido.abort());
    esconder();
    liberarPermissao();
    const erro = await desfecho;
    expect((erro as DOMException).name).toBe("AbortError");
    expect(microfoneLiberado()).toBe(true);
    expect(RecorderFalso.ultimo).toBeUndefined();
  });
});
