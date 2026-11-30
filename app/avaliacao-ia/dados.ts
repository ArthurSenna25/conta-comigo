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
export const MODELO = "gemini-3.5-flash-lite"; // tests/avaliacao-ia/README.md e lib/ai/README.md

// Resultados que não dá para derivar dos arquivos de casos. Cada um aponta para o documento de origem.

// tests/avaliacao-ia/README.md, "Resultado medido em 24/11/2026": segundo lote completo.
export const EXTRACAO_24_11 = { validas: 13, camposCorretos: 69, camposTotais: 182, http503: 11, timeouts: 1 } as const;

// docs/handoff/RELATORIO-25-11-ESTABILIDADE-IA.md, linha "25/11 22h32" (foto: 66/70, demais 100%).
export const EXTRACAO_25_11 = { validas: 25, camposCorretos: 178, camposTotais: 182, camposFoto: 66, camposFotoTotais: 70 } as const;

// docs/handoff/RELATORIO-28-11-CHAT-KB-UX.md: 27/27 no gabarito determinístico, sem chamar a IA.
// O teste de contagem exige que `total` continue igual a TOTAL_CHAT.
export const CHAT_DETERMINISTICO = { aprovados: 27, total: 27 } as const;

// tests/avaliacao-ia/CHAT.md, "Observado em 25/11/2026": lote completo final, corpus daquela data.
export const CHAT_GEMINI_25_11 = { aprovados: 13, total: 15 } as const;

// tests/avaliacao-ia/CHAT.md, "Observado em 26/11/2026 (perguntas de ouro)": versão anterior da base.
export const CHAT_GEMINI_26_11 = { aprovados: 6, total: 6 } as const;

// Casos que entraram no corpus depois do último lote real (o de 25/11 tinha 15).
export const CHAT_SEM_GEMINI = TOTAL_CHAT - CHAT_GEMINI_25_11.total;
