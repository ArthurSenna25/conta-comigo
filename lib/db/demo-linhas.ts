import type { SupabaseClient } from "@supabase/supabase-js";

type Linha = Record<string, unknown>;

/** Linhas da demo nas colunas do banco (montadas por lib/demo/modelo.ts, iguais às do seed). */
export type LinhasDaDemo = { perfil: Linha; lancamentos: Linha[]; consentimentos: Linha[] };

/**
 * Grava perfil, lançamentos e aceites da demo pelo client do USUÁRIO (a RLS vale, como no seed: `service_role`
 * não tem GRANT de tabela). Perfil primeiro, aceites por último. Qualquer erro LANÇA só com o código; quem
 * chama desfaz a conta inteira (rollback), então não há demo pela metade.
 */
export async function gravarLinhasDemo(db: SupabaseClient, linhas: LinhasDaDemo): Promise<void> {
  for (const [tabela, valores] of [
    ["perfis", linhas.perfil],
    ["lancamentos", linhas.lancamentos],
    ["consentimentos", linhas.consentimentos],
  ] as const) {
    const { error } = await db.from(tabela).insert(valores);
    if (error) throw new Error(`falha ao gravar ${tabela} (${error.code ?? "sem código"})`);
  }
}
