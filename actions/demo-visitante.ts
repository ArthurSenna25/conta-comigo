import "server-only";
import type { Resultado } from "@/lib/contracts";
import { criarClienteServidor } from "@/lib/db/cliente-servidor";
import { abrirVagaDemo, apagarContaDemo, criarUsuarioDemo, ErroDemoAdmin } from "@/lib/db/demo-admin";
import { gravarLinhasDemo } from "@/lib/db/demo-linhas";
import {
  IDADE_ORFA_MS,
  LIMPEZA_MAX_POR_RODADA,
  MENSAGEM_DEMO_CHEIA,
  MENSAGEM_DEMO_INDISPONIVEL,
  limiteDemosAtivas,
  linhasDaDemo,
  novasCredenciaisDemo,
} from "@/lib/demo/modelo";
import { ehContaDemo } from "@/lib/security/demo";

const erro = (mensagem: string): Resultado<never> => ({ ok: false, erro: { codigo: "interno", mensagem } });

/** Só o código/tipo vai ao log: a mensagem de erro de rede ou do Supabase pode carregar dado. */
const motivo = (e: unknown) => (e instanceof ErroDemoAdmin ? e.motivo : e instanceof Error ? e.name : "desconhecido");

/**
 * "Ver demonstração" com DEMO_POR_VISITANTE=1: cada visitante ganha a SUA conta descartável.
 * Ordem: já é demo? só segue → limpeza oportunista + teto → cria o usuário (admin) → login pelo client de
 * cookie → grava os dados pelo MESMO client (RLS vale). Qualquer falha depois de criar desfaz tudo (rollback).
 * `ok: true` = sessão aberta; quem chama redireciona. Nada de e-mail, senha ou id em log.
 */
export async function abrirDemoDoVisitante(): Promise<Resultado<null>> {
  const db = await criarClienteServidor();
  // Já está na demo (duplo clique, recarga): não cria outra conta nem gasta o limite de login do Auth. As claims
  // sozinhas não bastam: a limpeza de 12 h pode ter apagado a conta e o JWT segue válido até expirar. Confere que o
  // usuário ainda existe; senão encerra a sessão morta e abre uma demo nova.
  const { data: atual } = await db.auth.getClaims();
  if (ehContaDemo(atual?.claims)) {
    const { data: vivo } = await db.auth.getUser();
    if (vivo?.user) return { ok: true, dados: null };
    await db.auth.signOut({ scope: "local" }).catch(() => undefined);
  }

  try {
    const temVaga = await abrirVagaDemo({
      maxAtivas: limiteDemosAtivas(process.env.DEMO_MAX_ATIVOS),
      idadeOrfaMs: IDADE_ORFA_MS,
      maxPorRodada: LIMPEZA_MAX_POR_RODADA,
    });
    if (!temVaga) return erro(MENSAGEM_DEMO_CHEIA);
  } catch (e) {
    console.error("demo: sem contagem de demos", motivo(e)); // falha fechada: sem contagem não há teto
    return erro(MENSAGEM_DEMO_INDISPONIVEL);
  }

  const { email, senha } = novasCredenciaisDemo();
  let userId: string;
  try {
    userId = await criarUsuarioDemo(email, senha);
  } catch (e) {
    console.error("demo: conta não criada", motivo(e));
    return erro(MENSAGEM_DEMO_INDISPONIVEL);
  }

  try {
    const { error } = await db.auth.signInWithPassword({ email, password: senha }); // seta os cookies
    if (error) throw new Error(`login ${error.code ?? error.status ?? "sem código"}`);
    await gravarLinhasDemo(db, linhasDaDemo(userId));
  } catch (e) {
    console.error("demo: abertura falhou, desfazendo", e instanceof Error ? e.message : "desconhecido");
    await db.auth.signOut({ scope: "local" }).catch(() => undefined);
    // Se não apagar, a conta fica órfã e a limpeza oportunista (12 h) pega.
    await apagarContaDemo(userId).catch(() => false);
    return erro(MENSAGEM_DEMO_INDISPONIVEL);
  }
  return { ok: true, dados: null };
}
