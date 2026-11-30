import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { configSupabase } from "./config";

/**
 * Admin da demo por visitante (DEMO_POR_VISITANTE=1). ÚNICO módulo autorizado a chamar `deleteUser`
 * (tests/conta-demo.test.ts). Só usa a API de Auth e o Storage com a secret key: `service_role` não tem GRANT
 * de tabela (CLAUDE.md), então perfil, lançamentos e aceites são gravados pelo client do usuário (RLS vale)
 * e saem em cascata quando o usuário é apagado. O Storage NÃO cai em cascata: é limpo aqui.
 *
 * Regra de ouro: nunca apaga uma conta sem `app_metadata.demo === true` E `demo_visitante === true`, conferidos
 * por `getUserById` na hora de apagar (nem a lista de candidatas nem o id recebido bastam). A 2ª marca separa as
 * contas por visitante da conta COMPARTILHADA do seed (scripts/seed-demo.mjs), que também tem `demo: true`:
 * sem ela, ligar a flag apagaria a demo compartilhada. Nada de e-mail, id, senha ou mensagem do Supabase em
 * log ou erro: só códigos.
 */

const BUCKET = "documentos";
const POR_PAGINA = 100;
const MAX_PAGINAS = 10;

/** Falha do admin da demo. `motivo` é constante nossa ou código do Supabase, seguro para o log. */
export class ErroDemoAdmin extends Error {
  constructor(readonly motivo: string) {
    super("demo-admin falhou");
    this.name = "ErroDemoAdmin";
  }
}

export type ParametrosVaga = {
  /** Teto de demos abertas ao mesmo tempo. */
  maxAtivas: number;
  /** Demo mais velha que isto é órfã e pode ser apagada. */
  idadeOrfaMs: number;
  /** Máximo de contas apagadas por chamada. */
  maxPorRodada: number;
  agora?: number;
};

const codigo = (erro: { code?: string; status?: number } | null | undefined) =>
  erro?.code ?? erro?.status ?? "sem código";

/** Demo POR VISITANTE (as duas marcas). A compartilhada do seed só tem `demo`. Só a API admin escreve app_metadata. */
const ehDemoDoVisitante = (meta: Record<string, unknown> | undefined): boolean =>
  meta?.demo === true && meta?.demo_visitante === true;

/** Client novo por chamada e sem sessão; a secret key só é lida aqui. Falha fechada se faltar. */
function clienteAdmin(): SupabaseClient {
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!chave) throw new ErroDemoAdmin("chave ausente");
  return createClient(configSupabase().url, chave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Apaga documentos/{id}/ (o Storage não cai em cascata). Melhor esforço: falha só vai ao log. */
async function limparStorage(admin: SupabaseClient, userId: string): Promise<void> {
  try {
    const { data, error } = await admin.storage.from(BUCKET).list(userId, { limit: 1000 });
    if (error) return console.error("demo-admin: storage não listado", codigo(error));
    const arquivos = (data ?? []).filter((f) => f.id !== null); // pasta aninhada não é layout nosso: ignora
    if (!arquivos.length) return;
    const { error: erroRemover } = await admin.storage.from(BUCKET).remove(arquivos.map((f) => `${userId}/${f.name}`));
    if (erroRemover) console.error("demo-admin: storage não apagado", codigo(erroRemover));
  } catch (e) {
    console.error("demo-admin: storage falhou", e instanceof Error ? e.name : "desconhecido");
  }
}

/** Apaga SÓ se for conta de demo (marca conferida agora). `true` = apagou. Nunca lança. */
async function apagarSeDemo(admin: SupabaseClient, userId: string): Promise<boolean> {
  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) {
      console.error("demo-admin: conta não lida", codigo(error));
      return false;
    }
    if (!ehDemoDoVisitante(data.user.app_metadata)) {
      console.error("demo-admin: conta sem a marca de demo por visitante; NÃO apagada");
      return false;
    }
    await limparStorage(admin, userId);
    const { error: erroApagar } = await admin.auth.admin.deleteUser(userId);
    if (erroApagar) console.error("demo-admin: conta não apagada", codigo(erroApagar));
    return !erroApagar;
  } catch (e) {
    console.error("demo-admin: apagar falhou", e instanceof Error ? e.name : "desconhecido");
    return false;
  }
}

/** Contas marcadas como demo, com a data de criação. Paginado com limite (10 × 100). */
async function listarDemos(admin: SupabaseClient): Promise<{ id: string; criadoEm: number }[]> {
  const demos: { id: string; criadoEm: number }[] = [];
  // ponytail: varre no máximo 1.000 usuários do projeto; acima disso a contagem de demos subestima. Trocar por
  // um contador no banco (migration) se o projeto passar disso.
  for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: pagina, perPage: POR_PAGINA });
    if (error) throw new ErroDemoAdmin(`listar ${codigo(error)}`);
    for (const u of data.users) {
      if (ehDemoDoVisitante(u.app_metadata)) demos.push({ id: u.id, criadoEm: Date.parse(u.created_at) });
    }
    if (data.users.length < POR_PAGINA) break;
    if (pagina === MAX_PAGINAS) console.error("demo-admin: varredura truncada em 1.000 usuários; a contagem subestima");
  }
  return demos;
}

/**
 * Cria o usuário da demo já confirmado e marcado `app_metadata.demo = true` (só a API admin escreve essa
 * marca). Devolve o id.
 */
export async function criarUsuarioDemo(email: string, senha: string): Promise<string> {
  const { data, error } = await clienteAdmin().auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    app_metadata: { demo: true, demo_visitante: true },
  });
  if (error || !data.user) throw new ErroDemoAdmin(`criar ${codigo(error)}`);
  return data.user.id;
}

/** Rollback: desfaz a criação (e o que já foi gravado, em cascata). `false` = não apagou (a limpeza pega depois). */
export async function apagarContaDemo(userId: string): Promise<boolean> {
  return apagarSeDemo(clienteAdmin(), userId);
}

/**
 * Limpeza oportunista + teto. Apaga até `maxPorRodada` demos órfãs (as mais antigas primeiro, só as com mais
 * de `idadeOrfaMs`; uma demo recente pode ter um visitante usando agora). Devolve `true` se, depois disso,
 * ainda há vaga abaixo de `maxAtivas`. Não consegue listar = lança (falha fechada: sem contagem não há teto).
 */
export async function abrirVagaDemo(p: ParametrosVaga): Promise<boolean> {
  const admin = clienteAdmin();
  const agora = p.agora ?? Date.now();
  const demos = await listarDemos(admin);
  const orfas = demos
    .filter((d) => agora - d.criadoEm > p.idadeOrfaMs) // data ilegível (NaN) não é órfã: fica
    .sort((a, b) => a.criadoEm - b.criadoEm)
    .slice(0, p.maxPorRodada);
  // Em paralelo (são até 20 contas × 4 idas ao Supabase; em série estouraria o tempo da função). apagarSeDemo não lança.
  const resultados = await Promise.all(orfas.map((orfa) => apagarSeDemo(admin, orfa.id)));
  const apagadas = resultados.filter(Boolean).length;
  return demos.length - apagadas < p.maxAtivas;
}
