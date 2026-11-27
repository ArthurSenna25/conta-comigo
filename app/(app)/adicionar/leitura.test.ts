import { afterEach, describe, expect, it, vi } from "vitest";
import { mockIngest } from "@/lib/contracts/mocks";
import { lerNaIa, MSG_DEMORA, mensagemSemResposta, podeEnviarTexto, resultadoDaLeitura, type EntradaIa } from "./leitura";

describe("lerNaIa: envio da tela com fetch simulado", () => {
  const imagem: EntradaIa = { kind: "imagem", arquivo: new File([new Uint8Array(32)], "imagem.jpg", { type: "image/jpeg" }) };
  const responde = (status: number, corpo: unknown) =>
    vi.fn<typeof fetch>(async () => new Response(JSON.stringify(corpo), { status }));
  const enviado = (f: ReturnType<typeof vi.fn<typeof fetch>>) => f.mock.calls[0][1]?.body as FormData;

  afterEach(() => vi.unstubAllGlobals());

  it("imagem: POST /api/ingest com exatamente kind=imagem e arquivo; 200 → rascunhos", async () => {
    const f = responde(200, mockIngest);
    vi.stubGlobal("fetch", f);
    expect(await lerNaIa(imagem, new AbortController())).toEqual({ tipo: "rascunhos", rascunhos: mockIngest.rascunhos });
    expect(f.mock.calls[0][0]).toBe("/api/ingest");
    expect(f.mock.calls[0][1]?.method).toBe("POST");
    const fd = enviado(f);
    expect(Array.from(fd.keys())).toEqual(["kind", "arquivo"]);
    expect(fd.get("kind")).toBe("imagem");
    expect(fd.get("arquivo")).toBeInstanceOf(File);
  });

  it("áudio: exatamente kind=audio e arquivo (o File gravado, com o tipo dele)", async () => {
    const f = responde(200, mockIngest);
    vi.stubGlobal("fetch", f);
    const arquivo = new File([new Uint8Array(32)], "audio", { type: "audio/mp4" });
    await lerNaIa({ kind: "audio", arquivo }, new AbortController());
    const fd = enviado(f);
    expect(Array.from(fd.keys())).toEqual(["kind", "arquivo"]);
    expect(fd.get("kind")).toBe("audio");
    expect((fd.get("arquivo") as File).type).toBe("audio/mp4");
  });

  it("texto: kind=texto e o texto aparado", async () => {
    const f = responde(200, mockIngest);
    vi.stubGlobal("fetch", f);
    await lerNaIa({ kind: "texto", texto: "  recebi 120  " }, new AbortController());
    expect(Array.from(enviado(f).entries())).toEqual([["kind", "texto"], ["texto", "recebi 120"]]);
  });

  it("429, 503 sem corpo e 400 da demo seguem o mesmo tratamento do texto", async () => {
    vi.stubGlobal("fetch", responde(429, null));
    expect(await lerNaIa(imagem, new AbortController())).toEqual({ tipo: "erro", codigo: "429" });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 503 })));
    expect(await lerNaIa(imagem, new AbortController())).toEqual({ tipo: "erro", codigo: "503" });
    const recusa = { erro: { codigo: "invalido", mensagem: "Na demonstração, a imagem pode ter até 1,5 MB." } };
    vi.stubGlobal("fetch", responde(400, recusa));
    expect(await lerNaIa(imagem, new AbortController())).toEqual({ tipo: "falha", status: 400, mensagem: recusa.erro.mensagem });
  });

  it("sem rede: falha sem status com a mensagem de conexão", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    expect(await lerNaIa(imagem, new AbortController())).toEqual({ tipo: "falha", mensagem: mensagemSemResposta(false) });
  });

  // fetch que só termina quando o sinal aborta, como o navegador
  const pendurado = vi.fn<typeof fetch>((_u, init) => new Promise((_r, rejeitar) => {
    init?.signal?.addEventListener("abort", () => rejeitar(new DOMException("abortado", "AbortError")));
  }));

  it("estourou o prazo: mensagem de demora", async () => {
    vi.stubGlobal("fetch", pendurado);
    expect(await lerNaIa(imagem, new AbortController(), 5)).toEqual({ tipo: "falha", mensagem: MSG_DEMORA });
  });

  it("abortado por quem chamou (preencher na mão): null, a tela não muda", async () => {
    vi.stubGlobal("fetch", pendurado);
    const controle = new AbortController();
    const leitura = lerNaIa(imagem, controle);
    controle.abort();
    expect(await leitura).toBeNull();
  });
});

describe("podeEnviarTexto", () => {
  it("libera só com mais de 2 caracteres, sem contar espaços", () => {
    expect(podeEnviarTexto("")).toBe(false);
    expect(podeEnviarTexto("ab")).toBe(false);
    expect(podeEnviarTexto("   ab   ")).toBe(false);
    expect(podeEnviarTexto("abc")).toBe(true);
  });
});

describe("resultadoDaLeitura", () => {
  it("200 no contrato → rascunhos", () => {
    expect(resultadoDaLeitura(200, mockIngest)).toEqual({ tipo: "rascunhos", rascunhos: mockIngest.rascunhos });
  });

  it("200 sem rascunho → falha com saída manual", () => {
    expect(resultadoDaLeitura(200, { rascunhos: [], perguntasPendentes: [] })).toMatchObject({ tipo: "falha", status: 200 });
  });

  it("200 fora do contrato conta como IA fora do ar", () => {
    expect(resultadoDaLeitura(200, { rascunhos: "x" })).toEqual({ tipo: "erro", codigo: "503" });
  });

  it("429 vira EstadoErro de limite, com ou sem corpo", () => {
    expect(resultadoDaLeitura(429, null)).toEqual({ tipo: "erro", codigo: "429" });
    const corpo = { erro: { codigo: "limite_ia", mensagem: "Limite" } };
    expect(resultadoDaLeitura(429, corpo)).toEqual({ tipo: "erro", codigo: "429" });
  });

  it("504 sem o nosso JSON (Vercel) mostra a demora, não 'indisponível'", () => {
    expect(resultadoDaLeitura(504, null)).toEqual({ tipo: "falha", status: 504, mensagem: MSG_DEMORA });
    expect(resultadoDaLeitura(504, "<html>Gateway Timeout</html>")).toMatchObject({ tipo: "falha", mensagem: MSG_DEMORA });
  });

  it("timeout do cliente (fetch sem resposta) mostra a demora; outra falha, a conexão", () => {
    expect(mensagemSemResposta(true)).toBe(MSG_DEMORA);
    expect(mensagemSemResposta(false)).toMatch(/conexão/);
  });

  it("5xx com o nosso ErroResposta mantém a mensagem pública do servidor", () => {
    const corpo = { erro: { codigo: "ia_indisponivel", mensagem: "A IA está fora do ar agora." } };
    expect(resultadoDaLeitura(503, corpo)).toEqual({ tipo: "falha", status: 503, mensagem: "A IA está fora do ar agora." });
  });

  it("5xx sem o nosso JSON (que não seja 504) continua IA fora do ar", () => {
    expect(resultadoDaLeitura(503, null)).toEqual({ tipo: "erro", codigo: "503" });
    expect(resultadoDaLeitura(500, null)).toEqual({ tipo: "erro", codigo: "503" });
  });

  it("401/403/422 mostram a mensagem segura da rota", () => {
    const corpo = { erro: { codigo: "nao_autenticado", mensagem: "Entre na sua conta para continuar." } };
    expect(resultadoDaLeitura(401, corpo)).toEqual({ tipo: "falha", status: 401, mensagem: "Entre na sua conta para continuar." });
    expect(resultadoDaLeitura(403, "lixo")).toMatchObject({ tipo: "falha", status: 403 });
  });
});
