// Modelo da demo por visitante (DEMO_POR_VISITANTE=1): o que cada conta descartável recebe ao nascer.
// Puro: sem next, sem supabase, sem fs. Os dados são os do seed (scripts/seed-demo.mjs), com as datas fixas
// dos mocks. A partir de 01/01/2027 o engine conta o ano-calendário novo e o estado inicial muda (PROGRESS.md).
import { VERSAO_CONSENTIMENTO } from "@/lib/contracts";
import { mockLancamentos, mockPerfil } from "@/lib/contracts/mocks";
import { montarLinhasDoSeed } from "@/scripts/seed-demo-linhas";

/** Domínio reservado (RFC 2606): o e-mail da demo nunca recebe nem colide com e-mail real. */
export const DOMINIO_EMAIL_DEMO = "demo.invalid";
/** Conta de demo com mais tempo que isto é órfã (o visitante já foi embora): a limpeza oportunista apaga. */
export const IDADE_ORFA_MS = 12 * 60 * 60 * 1000;
/** No máximo isto é apagado por rodada de limpeza (limita o tempo da chamada que paga a faxina). */
export const LIMPEZA_MAX_POR_RODADA = 20;
export const DEMOS_ATIVAS_PADRAO = 150;

export const MENSAGEM_DEMO_CHEIA = "Muitas demonstrações abertas agora. Tente de novo em alguns minutos.";
export const MENSAGEM_DEMO_INDISPONIVEL = "A demonstração não está disponível agora. Tente de novo mais tarde.";

/** Só o valor exato "1" liga. Qualquer outra coisa (vazio, "true", " 1") mantém a conta compartilhada. */
export function demoPorVisitanteLigada(valor: string | undefined): boolean {
  return valor === "1";
}

/** Teto de demos abertas ao mesmo tempo: inteiro > 0 só com dígitos; senão o padrão (finito, nunca ilimitado). */
export function limiteDemosAtivas(valor: string | undefined): number {
  if (valor === undefined || !/^\d+$/.test(valor)) return DEMOS_ATIVAS_PADRAO;
  const n = Number(valor);
  return Number.isSafeInteger(n) && n > 0 ? n : DEMOS_ATIVAS_PADRAO;
}

/** E-mail único e senha aleatória longa (256 bits). A senha só existe nesta requisição: nunca é guardada. */
export function novasCredenciaisDemo(): { email: string; senha: string } {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const senha = Buffer.from(bytes).toString("base64url");
  return { email: `demo-${crypto.randomUUID()}@${DOMINIO_EMAIL_DEMO}`, senha };
}

/** Perfil, 30 lançamentos e os 3 aceites vigentes, nas colunas do banco: iguais aos do seed. */
export function linhasDaDemo(userId: string) {
  return montarLinhasDoSeed({
    userId,
    perfil: mockPerfil,
    lancamentos: mockLancamentos,
    versao: VERSAO_CONSENTIMENTO,
  });
}
