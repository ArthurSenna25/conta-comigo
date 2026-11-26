import { describe, expect, it, vi } from "vitest";
import { comprimirAte, dimensoesAlvo, ErroImagem, LADO_MAX_PX, MSG_IMAGEM_GRANDE, MSG_IMAGEM_ILEGIVEL, PASSOS_COMPRESSAO } from "./imagem";

describe("dimensoesAlvo", () => {
  it("reduz o lado maior até o teto, mantendo a proporção (retrato e paisagem)", () => {
    expect(dimensoesAlvo(3000, 4000, LADO_MAX_PX)).toEqual({ largura: 1200, altura: 1600 });
    expect(dimensoesAlvo(4032, 3024, LADO_MAX_PX)).toEqual({ largura: 1600, altura: 1200 });
  });

  it("não amplia imagem menor que o teto", () => {
    expect(dimensoesAlvo(1080, 1920, 2000)).toEqual({ largura: 1080, altura: 1920 });
    expect(dimensoesAlvo(800, 600, LADO_MAX_PX)).toEqual({ largura: 800, altura: 600 });
  });

  it("print muito comprido não zera o lado menor", () => {
    expect(dimensoesAlvo(10, 100_000, LADO_MAX_PX)).toEqual({ largura: 1, altura: 1600 });
  });

  it.each([[0, 100], [100, -1], [Number.NaN, 100], [Infinity, 100]])("dimensão inválida %s×%s: erro legível", (l, a) => {
    expect(() => dimensoesAlvo(l, a, LADO_MAX_PX)).toThrow(ErroImagem);
  });
});

describe("comprimirAte", () => {
  const jpeg = (bytes: number) => new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });

  it("para no primeiro passo que cabe", async () => {
    const codificar = vi.fn(async (_lado: number, q: number) => jpeg(q >= 0.8 ? 2000 : 900));
    const blob = await comprimirAte(1000, codificar);
    expect(blob.size).toBe(900);
    expect(codificar.mock.calls).toEqual([[1600, 0.8], [1600, 0.65]]);
  });

  it("baixa qualidade e depois o tamanho até o último passo; não coube → erro claro", async () => {
    const codificar = vi.fn(async () => jpeg(5000));
    await expect(comprimirAte(1000, codificar)).rejects.toThrow(MSG_IMAGEM_GRANDE);
    expect(codificar).toHaveBeenCalledTimes(PASSOS_COMPRESSAO.length);
    expect(codificar.mock.calls.at(-1)).toEqual([900, 0.5]);
  });

  it("navegador sem JPEG (toBlob devolve PNG ou null) conta como ilegível", async () => {
    await expect(comprimirAte(1000, async () => new Blob(["x"], { type: "image/png" }))).rejects.toThrow(MSG_IMAGEM_ILEGIVEL);
    await expect(comprimirAte(1000, async () => null)).rejects.toThrow(MSG_IMAGEM_ILEGIVEL);
  });
});
