import { describe, expect, it } from "vitest";
import { abrirSozinho, DICAS, ladoDoCartao, marcarAoAbrir, proximaDica, rotuloAvancar } from "./tour-regras";

describe("quando mostrar", () => {
  it("abre sozinho só se o aparelho não viu", () => {
    expect(abrirSozinho(false)).toBe(true);
    expect(abrirSozinho(true)).toBe(false);
  });
  it("conta real marca ao abrir; demo só ao pular ou terminar", () => {
    expect(marcarAoAbrir(false)).toBe(true);
    expect(marcarAoAbrir(true)).toBe(false);
  });
});

describe("navegação", () => {
  it("avança 0 → 1 → 2 e termina", () => {
    expect(proximaDica(0)).toBe(1);
    expect(proximaDica(1)).toBe(2);
    expect(proximaDica(2)).toBeNull();
  });
  it("só a última diz Começar a usar", () => {
    expect(rotuloAvancar(0)).toBe("Próxima dica");
    expect(rotuloAvancar(1)).toBe("Próxima dica");
    expect(rotuloAvancar(2)).toBe("Começar a usar");
  });
  it("cartão vai para o lado com espaço", () => {
    expect(ladoDoCartao({ top: 150, bottom: 500 }, 844)).toBe("abaixo");
    expect(ladoDoCartao({ top: 700, bottom: 760 }, 844)).toBe("acima");
  });
});

describe("DICAS", () => {
  it("são 3: limite, Adicionar e chat", () => {
    expect(DICAS.map((d) => d.alvo)).toEqual(["#limite", "[data-fab]", 'nav[aria-label="Principal"] a[href="/chat"]']);
  });
  it("não prometem o que o app não faz", () => {
    const texto = DICAS.map((d) => `${d.titulo} ${d.corpo}`).join(" ");
    expect(texto).toMatch(/quem confirma é você/);
    expect(texto).toMatch(/Foto, print, áudio/);
    expect(texto).not.toMatch(/sempre com a lei|a IA calcula|R\$/);
  });
});
