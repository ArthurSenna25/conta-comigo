import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as dados from "@/app/avaliacao-ia/dados";
import { metadata } from "@/app/avaliacao-ia/page";

const ler = (arquivo: string): { modalidade?: string }[] =>
  JSON.parse(readFileSync(new URL(`./${arquivo}`, import.meta.url), "utf8"));

const raiz = new URL("../../", import.meta.url);
const textoDaPagina = readFileSync(new URL("app/avaliacao-ia/page.tsx", raiz), "utf8").replace(/\s+/g, " ");

describe("página /avaliacao-ia", () => {
  it("usa a contagem de casos-chat.json", () => {
    expect(dados.TOTAL_CHAT).toBe(ler("casos-chat.json").length);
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

  it("cada fonte citada existe no repositório", () => {
    for (const caminho of Object.values(dados.FONTES)) {
      expect(existsSync(new URL(caminho, raiz)), caminho).toBe(true);
    }
  });

  it("cada número publicado aparece no arquivo de origem", () => {
    const conteudo = (caminho: string): string => readFileSync(new URL(caminho, raiz), "utf8").replace(/\s+/g, " ");
    const esperado: [string, string[]][] = [
      [dados.FONTES.historico24, ["13/25", "69/182", "15/25", "97/182", "| 31 |", "13:16:51", "13:49:46"]],
      [dados.FONTES.estabilidade25, ["| 25/11 22h32 | 25/25 (100,0%)", "178/182 (97,8%)"]],
      [dados.FONTES.chatHistorico, ["**13 de 15**", "**6 de 6**", "5 chamadas HTTP 200", "uma resposta local"]],
      [dados.FONTES.chatKbUx28, ["27/27 casos no gabarito determinístico"]],
      [dados.FONTES.chat28, ["Aprovação 8/8", "7 chamadas reais", "zero fontes incorretas"]],
      [dados.FONTES.midias29, ["28/28", "21/21"]],
      [dados.FONTES.consolidado, ["12/12", "49/49", "zero retries"]],
    ];
    for (const [caminho, trechos] of esperado) {
      const texto = conteudo(caminho).toLowerCase();
      for (const trecho of trechos) expect(texto, `${caminho}: ${trecho}`).toContain(trecho.toLowerCase());
    }
  });

  it("25/11 e chat histórico: números da página batem com as fontes", () => {
    expect(dados.EXTRACAO_25_11).toEqual({ validas: 25, camposCorretos: 178 });
    expect(dados.percentual(178, 182)).toBe("97,8%");
    expect(dados.CHAT_GEMINI_25_11).toEqual({ aprovados: 13, total: 15 });
    expect(dados.CHAT_GEMINI_26_11).toEqual({ aprovados: 6, total: 6, chamadasHttp200: 5, respostasLocais: 1 });
    expect(dados.CHAT_GEMINI_26_11.chamadasHttp200 + dados.CHAT_GEMINI_26_11.respostasLocais).toBe(
      dados.CHAT_GEMINI_26_11.total,
    );
  });

  it("o 27/27 determinístico cobre o corpus atual e fica fora das somas com IA real", () => {
    expect(dados.CHAT_DETERMINISTICO).toEqual({ aprovados: 27, total: 27 });
    expect(dados.CHAT_DETERMINISTICO.total).toBe(dados.TOTAL_CHAT);
    expect(textoDaPagina).toContain("Teste automatizado do chat, sem IA");
  });

  it("24/11: duas rodadas distintas, com os números da nota histórica", () => {
    expect(dados.EXTRACAO_24_11_13H16).toEqual({ validas: 13, camposCorretos: 69 });
    expect(dados.EXTRACAO_24_11_13H49).toEqual({
      validas: 15,
      camposCorretos: 97,
      tentativas: 31,
      retries: 6,
      http503: 12,
      http429: 0,
      timeouts: 4,
    });
    expect(dados.CAMPOS_EXTRACAO).toBe(182);
    expect(dados.TOTAL_EXTRACAO).toBe(25);
    expect(dados.percentual(97, 182)).toBe("53,3%");
  });

  it("28 e 29/11: os totais fecham com o consolidado", () => {
    const { CHAT_28_11, IMAGENS_29_11, AUDIOS_29_11, MIDIAS_29_11_HTTP200, CONSOLIDADO } = dados;
    expect(CHAT_28_11.http200 + CHAT_28_11.deterministicas).toBe(CHAT_28_11.total);
    expect(CHAT_28_11.fontesIncorretas).toBe(0);
    expect(CHAT_28_11.citacoes).toBe(6);
    expect(IMAGENS_29_11.campos).toBe(28);
    expect(AUDIOS_29_11.campos).toBe(21);
    expect(MIDIAS_29_11_HTTP200).toBe(IMAGENS_29_11.aprovados + AUDIOS_29_11.aprovados);
    expect(CONSOLIDADO.total).toBe(CHAT_28_11.total + IMAGENS_29_11.total + AUDIOS_29_11.total);
    expect(CONSOLIDADO.aprovados).toBe(CONSOLIDADO.total);
    expect(CONSOLIDADO.chamadasReais).toBe(CHAT_28_11.http200 + MIDIAS_29_11_HTTP200);
    expect(CONSOLIDADO.deterministicas).toBe(CHAT_28_11.deterministicas);
    expect(CONSOLIDADO.campos).toBe(IMAGENS_29_11.campos + AUDIOS_29_11.campos);
  });

  it("deixa claro que avaliação local não é a validação integrada no celular", () => {
    expect(textoDaPagina).toContain("Avaliação local não é a mesma coisa que a validação integrada no celular");
  });

  it("avisa que a IA só roda na conta de demonstração, no topo e nas limitações", () => {
    expect(dados.AVISO_DEMO).toContain("somente na conta de demonstração");
    expect(dados.AVISO_DEMO).toContain("plano gratuito");
    expect(textoDaPagina.match(/\{AVISO_DEMO\}/g)?.length).toBe(2);
  });

  it("24 e 25/11: 'respostas válidas' e 'campos corretos', nunca 'casos'", () => {
    expect(textoDaPagina).toContain("respostas válidas.");
    expect(textoDaPagina).toContain("campos corretos");
    expect(textoDaPagina).not.toMatch(/validas\}\/\{TOTAL_EXTRACAO\} casos/);
  });

  it("não publica que o 6/6 é adicional aos 15 originais (CHAT.md não identifica os casos)", () => {
    expect(textoDaPagina).not.toMatch(/adicional aos 15/);
  });

  it("não afirma que casos do chat nunca foram ao Gemini", () => {
    expect(textoDaPagina).not.toMatch(/nunca foram|ainda não foram executados/);
  });
});
