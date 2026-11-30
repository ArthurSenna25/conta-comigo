import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as dados from "@/app/avaliacao-ia/dados";
import { metadata } from "@/app/avaliacao-ia/page";

const ler = (arquivo: string): { modalidade?: string }[] =>
  JSON.parse(readFileSync(new URL(`./${arquivo}`, import.meta.url), "utf8"));

describe("página /avaliacao-ia", () => {
  it("usa a contagem de casos-chat.json", () => {
    expect(dados.TOTAL_CHAT).toBe(ler("casos-chat.json").length);
    // o 27/27 determinístico documentado precisa cobrir o corpus atual; se o corpus mudar, atualize a fonte
    expect(dados.CHAT_DETERMINISTICO.total).toBe(dados.TOTAL_CHAT);
    expect(dados.CHAT_SEM_GEMINI).toBe(dados.TOTAL_CHAT - dados.CHAT_GEMINI_25_11.total);
  });

  it("usa a contagem de casos.json por modalidade", () => {
    const casos = ler("casos.json");
    expect(dados.TOTAL_EXTRACAO).toBe(casos.length);
    for (const [modalidade, total] of Object.entries(dados.POR_MODALIDADE)) {
      expect(total).toBe(casos.filter((c) => c.modalidade === modalidade).length);
    }
    expect(Object.values(dados.POR_MODALIDADE).reduce((a, b) => a + b, 0)).toBe(casos.length);
  });

  it("exporta metadata com title e description", () => {
    expect(metadata.title).toBeTruthy();
    expect(metadata.description).toBeTruthy();
  });
});
