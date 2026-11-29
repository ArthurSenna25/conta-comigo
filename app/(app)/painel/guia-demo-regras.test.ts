import { describe, expect, it } from "vitest";
import { mostrarGuiaDemo, PASSOS_GUIA } from "./guia-demo-regras";

describe("mostrarGuiaDemo", () => {
  it("demo que ainda não pulou mostra", () => {
    expect(mostrarGuiaDemo({ demo: true, pulou: false })).toBe(true);
  });
  it("conta real nunca mostra", () => {
    expect(mostrarGuiaDemo({ demo: false, pulou: false })).toBe(false);
    expect(mostrarGuiaDemo({ demo: false, pulou: true })).toBe(false);
  });
  it("demo que pulou não mostra", () => {
    expect(mostrarGuiaDemo({ demo: true, pulou: true })).toBe(false);
  });
});

describe("PASSOS_GUIA", () => {
  it("tem 5 passos, sem valores em reais", () => {
    expect(PASSOS_GUIA).toHaveLength(5);
    expect(PASSOS_GUIA.map((p) => p.texto).join(" ")).not.toMatch(/R\$|\d{2,}/);
  });
  it("links internos apontam só para destinos existentes", () => {
    const hrefs = PASSOS_GUIA.flatMap((p) => (p.href ? [p.href] : []));
    expect(hrefs).toEqual(["#limite", "/adicionar", "/chat"]);
  });
});
