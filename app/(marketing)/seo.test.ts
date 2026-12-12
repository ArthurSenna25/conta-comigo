import { describe, expect, it } from "vitest";
import { DESCRICAO, DESCRICAO_MAX } from "./seo";

describe("meta description", () => {
  it(`tem no máximo ${DESCRICAO_MAX} caracteres`, () => {
    expect(DESCRICAO.length).toBeLessThanOrEqual(DESCRICAO_MAX);
  });
});
