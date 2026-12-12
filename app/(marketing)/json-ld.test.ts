import { describe, expect, it } from "vitest";
import { serializarJsonLd } from "./json-ld";

describe("serializarJsonLd", () => {
  it("não deixa texto fechar a tag script", () => {
    const saida = serializarJsonLd({ text: "</script><script>alert(1)</script>" });
    expect(saida).not.toContain("<");
    expect(JSON.parse(saida)).toEqual({ text: "</script><script>alert(1)</script>" });
  });
});
