import casosChat from "@/tests/avaliacao-ia/casos-chat.json";
import casosExtracao from "@/tests/avaliacao-ia/casos.json";

// Contagens derivadas dos próprios arquivos de casos: a página não diverge deles.
export const TOTAL_CHAT = casosChat.length;
export const TOTAL_EXTRACAO = casosExtracao.length;

const contar = (modalidade: string): number =>
  casosExtracao.filter((caso) => caso.modalidade === modalidade).length;

export const POR_MODALIDADE = {
  foto: contar("foto"),
  print: contar("print"),
  audio: contar("audio"),
  texto: contar("texto"),
} as const;

export const REPOSITORIO = "https://github.com/ArthurSenna25/conta-comigo";
export const AVISO_DEMO =
  "A extração e o chat por IA estão disponíveis somente na conta de demonstração durante a avaliação, por causa do plano gratuito do provedor.";
export const MODELO = "gemini-3.5-flash-lite";

// Todo resultado abaixo vem de um arquivo versionado do repositório. O teste confere que cada arquivo existe e
// que o número aparece nele. Resultado sem origem versionada não entra aqui.
const PASTA = "docs/handoff/avaliacao-ia";
export const FONTES = {
  historico24: `${PASTA}/NOTA-24-11-RODADAS-HISTORICAS.md`,
  chat28: `${PASTA}/RELATORIO-28-11-AVALIACAO-REAL-CHAT.md`,
  midias29: `${PASTA}/RELATORIO-29-11-AVALIACAO-REAL-MIDIAS.md`,
  consolidado: `${PASTA}/CONSOLIDADO-AVALIACAO-IA.md`,
  estabilidade25: "docs/handoff/RELATORIO-25-11-ESTABILIDADE-IA.md",
  chatHistorico: "tests/avaliacao-ia/CHAT.md",
  chatKbUx28: "docs/handoff/RELATORIO-28-11-CHAT-KB-UX.md",
  testeChat: "tests/avaliacao-ia/chat.test.ts",
} as const;

export const CAMPOS_EXTRACAO = 182; // campos esperados dos 25 casos (NOTA-24-11, "Critérios de contagem")

// NOTA-24-11: duas execuções distintas no mesmo dia (horário de Brasília).
export const EXTRACAO_24_11_13H16 = { validas: 13, camposCorretos: 69 } as const;
export const EXTRACAO_24_11_13H49 = {
  validas: 15,
  camposCorretos: 97,
  tentativas: 31,
  retries: 6,
  http503: 12,
  http429: 0,
  timeouts: 4,
} as const;

// RELATORIO-25-11-ESTABILIDADE-IA, linha "25/11 22h32": 25/25 e 178/182 (97,8%), sem retries, 503, 429 ou timeouts.
export const EXTRACAO_25_11 = { validas: 25, camposCorretos: 178 } as const;

// tests/avaliacao-ia/CHAT.md, "Observado em 25/11/2026": lote completo com o prompt final, corpus daquela data.
export const CHAT_GEMINI_25_11 = { aprovados: 13, total: 15 } as const;

// tests/avaliacao-ia/CHAT.md, "Observado em 26/11/2026 (perguntas de ouro)": revisão anterior da base de fontes.
export const CHAT_GEMINI_26_11 = { aprovados: 6, total: 6, chamadasHttp200: 5, respostasLocais: 1 } as const;

// docs/handoff/RELATORIO-28-11-CHAT-KB-UX.md, "Testes e próximos passos": 27/27 no gabarito determinístico.
// É teste automatizado (tests/avaliacao-ia/chat.test.ts), não chama a IA. O teste da página exige total == TOTAL_CHAT.
export const CHAT_DETERMINISTICO = { aprovados: 27, total: 27 } as const;

// RELATORIO-28-11-AVALIACAO-REAL-CHAT: main com o PR #56 incorporado.
export const CHAT_28_11 = {
  aprovados: 8,
  total: 8,
  http200: 7,
  deterministicas: 1,
  citacoes: 6,
  fontesIncorretas: 0,
} as const;

// RELATORIO-29-11-AVALIACAO-REAL-MIDIAS.
export const IMAGENS_29_11 = { aprovados: 2, total: 2, campos: 28 } as const;
export const AUDIOS_29_11 = { aprovados: 2, total: 2, campos: 21 } as const;
export const MIDIAS_29_11_HTTP200 = 4;

// CONSOLIDADO-AVALIACAO-IA: o "49/49" é só de extração (imagens + áudios); o chat não tem métrica por campo.
export const CONSOLIDADO = {
  aprovados: 12,
  total: 12,
  chamadasReais: 11,
  deterministicas: 1,
  campos: 49,
} as const;

export function percentual(parte: number, total: number): string {
  return `${((parte / total) * 100).toFixed(1).replace(".", ",")}%`;
}
