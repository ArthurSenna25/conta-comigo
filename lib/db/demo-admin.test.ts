import { beforeEach, describe, expect, it, vi } from "vitest";
import { abrirVagaDemo, apagarContaDemo, criarUsuarioDemo, ErroDemoAdmin } from "./demo-admin";

const m = vi.hoisted(() => ({
  createUser: vi.fn(),
  getUserById: vi.fn(),
  deleteUser: vi.fn(),
  listUsers: vi.fn(),
  list: vi.fn(),
  remove: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@supabase/supabase-js", () => ({ createClient: m.createClient }));

const AGORA = Date.parse("2026-11-29T12:00:00Z");
const HORA = 3_600_000;
const params = { maxAtivas: 150, idadeOrfaMs: 12 * HORA, maxPorRodada: 20, agora: AGORA };

const DEMO_VISITANTE = { demo: true, demo_visitante: true };
/** A conta COMPARTILHADA do seed: tem `demo: true`, mas não é de visitante. */
const DEMO_COMPARTILHADA = { demo: true };

type U = { id: string; app_metadata: Record<string, unknown>; created_at: string };
const usuario = (id: string, horasAtras: number, demo: boolean): U => ({
  id,
  app_metadata: demo ? { demo: true, demo_visitante: true } : {},
  created_at: new Date(AGORA - horasAtras * HORA).toISOString(),
});
/** listUsers devolve estas páginas em ordem e, depois, vazio. */
const paginas = (...p: U[][]) => {
  for (const users of p) m.listUsers.mockResolvedValueOnce({ data: { users }, error: null });
  m.listUsers.mockResolvedValue({ data: { users: [] }, error: null });
};
const idsApagados = () => m.deleteUser.mock.calls.map((c) => c[0]);

beforeEach(() => {
  vi.resetAllMocks();
  m.createClient.mockImplementation(() => ({
    auth: { admin: { createUser: m.createUser, getUserById: m.getUserById, deleteUser: m.deleteUser, listUsers: m.listUsers } },
    storage: { from: () => ({ list: m.list, remove: m.remove }) },
  }));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://exemplo.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "publicavel");
  vi.stubEnv("SUPABASE_SECRET_KEY", "segredo-de-teste");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  // por padrão a conta lida na hora de apagar tem a marca (o teste sobrescreve quando precisa)
  m.getUserById.mockImplementation(async (id: string) => ({ data: { user: { id, app_metadata: DEMO_VISITANTE } }, error: null }));
  m.deleteUser.mockResolvedValue({ error: null });
  m.list.mockResolvedValue({ data: [], error: null });
  m.remove.mockResolvedValue({ error: null });
});

describe("criarUsuarioDemo", () => {
  it("cria já confirmado e marcado como demo, e devolve o id", async () => {
    m.createUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    await expect(criarUsuarioDemo("demo-x@demo.invalid", "senha-longa")).resolves.toBe("u1");
    expect(m.createUser).toHaveBeenCalledWith({
      email: "demo-x@demo.invalid",
      password: "senha-longa",
      email_confirm: true,
      app_metadata: { demo: true, demo_visitante: true },
    });
    expect(m.createClient).toHaveBeenCalledWith(
      "https://exemplo.supabase.co",
      "segredo-de-teste",
      expect.objectContaining({ auth: expect.objectContaining({ persistSession: false }) }),
    );
  });

  it("erro do Auth lança só com o código (sem mensagem, e-mail ou senha)", async () => {
    m.createUser.mockResolvedValue({ data: { user: null }, error: { code: "over_email_send_rate_limit", message: "demo-x@demo.invalid já existe" } });
    const falha = await criarUsuarioDemo("demo-x@demo.invalid", "senha-longa").catch((e: unknown) => e);
    expect(falha).toBeInstanceOf(ErroDemoAdmin);
    expect((falha as ErroDemoAdmin).motivo).toBe("criar over_email_send_rate_limit");
    expect(JSON.stringify([(falha as Error).message, (falha as ErroDemoAdmin).motivo])).not.toContain("demo-x");
  });

  it("falha fechada: sem SUPABASE_SECRET_KEY não chama nada", async () => {
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    await expect(criarUsuarioDemo("a@demo.invalid", "s")).rejects.toMatchObject({ motivo: "chave ausente" });
    expect(m.createClient).not.toHaveBeenCalled();
  });
});

describe("abrirVagaDemo: limpeza", () => {
  it("apaga só demo órfã (>12 h) COM a marca; ignora conta real, mesmo antiga e com o nome do negócio da demo", async () => {
    paginas([
      usuario("demo-velha", 13, true),
      usuario("demo-nova", 1, true),
      { ...usuario("real-velha", 100, false), app_metadata: { nome_negocio: "Loja da Marta Modas" } },
    ]);
    await abrirVagaDemo(params);
    expect(idsApagados()).toEqual(["demo-velha"]);
  });

  it("NUNCA apaga nem conta a demo compartilhada do seed (demo: true sem demo_visitante), mesmo antiga", async () => {
    paginas([{ ...usuario("compartilhada", 500, false), app_metadata: DEMO_COMPARTILHADA }, usuario("n1", 1, true)]);
    m.getUserById.mockImplementation(async (id: string) => ({ data: { user: { id, app_metadata: DEMO_COMPARTILHADA } }, error: null }));
    await expect(abrirVagaDemo({ ...params, maxAtivas: 2 })).resolves.toBe(true); // só n1 conta: 1 < 2
    expect(m.deleteUser).not.toHaveBeenCalled();
    await expect(apagarContaDemo("compartilhada")).resolves.toBe(false); // nem pelo caminho do rollback
    expect(m.deleteUser).not.toHaveBeenCalled();
  });

  it("confere a marca com getUserById na hora de apagar: sem marca, não apaga", async () => {
    paginas([usuario("candidata", 20, true)]);
    m.getUserById.mockResolvedValue({ data: { user: { id: "candidata", app_metadata: {} } }, error: null });
    await abrirVagaDemo(params);
    expect(m.getUserById).toHaveBeenCalledWith("candidata");
    expect(m.deleteUser).not.toHaveBeenCalled();
  });

  it("respeita o limite de 20 por chamada, as mais antigas primeiro", async () => {
    paginas(Array.from({ length: 30 }, (_, i) => usuario(`d${i}`, 13 + i, true)));
    await abrirVagaDemo(params);
    const apagados = idsApagados();
    expect(apagados).toHaveLength(20);
    expect(apagados[0]).toBe("d29"); // a mais antiga (42 h)
    expect(apagados).not.toContain("d0"); // as mais novas ficam para a próxima rodada
  });

  it("apaga também o Storage (documentos/{id}/) e segue mesmo se o Storage falhar", async () => {
    paginas([usuario("d1", 20, true), usuario("d2", 21, true)]);
    m.list.mockResolvedValueOnce({ data: [{ id: "f1", name: "a.jpg" }], error: null });
    m.list.mockResolvedValueOnce({ data: null, error: { code: "storage_down" } });
    await abrirVagaDemo(params);
    expect(m.remove).toHaveBeenCalledWith(["d2/a.jpg"]); // d2 é a mais velha: apagada primeiro
    expect(idsApagados().sort()).toEqual(["d1", "d2"]); // falha de Storage em d1 não impediu apagar a conta (em paralelo: sem ordem)
  });

  it("falha ao apagar uma não impede as outras e não conta como vaga liberada", async () => {
    paginas([usuario("d1", 20, true), usuario("d2", 21, true)]);
    m.deleteUser.mockResolvedValueOnce({ error: { code: "falhou" } });
    expect(await abrirVagaDemo({ ...params, maxAtivas: 2 })).toBe(true); // 2 listadas - 1 apagada = 1 < 2
    expect(m.deleteUser).toHaveBeenCalledTimes(2);
  });

  it("pagina com limite (10 páginas de 100) e para antes se a página vier incompleta", async () => {
    m.listUsers.mockResolvedValue({ data: { users: Array.from({ length: 100 }, (_, i) => usuario(`r${i}`, 1, false)) }, error: null });
    await abrirVagaDemo(params);
    expect(m.listUsers).toHaveBeenCalledTimes(10);
    expect(m.listUsers).toHaveBeenLastCalledWith({ page: 10, perPage: 100 });

    m.listUsers.mockReset();
    paginas([usuario("a", 1, false)]);
    await abrirVagaDemo(params);
    expect(m.listUsers).toHaveBeenCalledTimes(1);
  });

  it("falha fechada: não conseguir listar lança (sem contagem não há teto)", async () => {
    m.listUsers.mockResolvedValue({ data: null, error: { code: "unexpected_failure" } });
    await expect(abrirVagaDemo(params)).rejects.toMatchObject({ motivo: "listar unexpected_failure" });
    expect(m.deleteUser).not.toHaveBeenCalled();
  });
});

describe("abrirVagaDemo: teto de demos ativas", () => {
  it("cheio (ativas >= teto, nenhuma órfã) devolve false", async () => {
    paginas(Array.from({ length: 3 }, (_, i) => usuario(`n${i}`, 1, true)));
    await expect(abrirVagaDemo({ ...params, maxAtivas: 3 })).resolves.toBe(false);
    expect(m.deleteUser).not.toHaveBeenCalled(); // demo recente pode ter visitante usando: nunca é apagada
  });

  it("abaixo do teto devolve true", async () => {
    paginas(Array.from({ length: 3 }, (_, i) => usuario(`n${i}`, 1, true)));
    await expect(abrirVagaDemo({ ...params, maxAtivas: 4 })).resolves.toBe(true);
  });

  it("a limpeza abre vaga: 3 no teto de 3, uma órfã apagada => true", async () => {
    paginas([usuario("velha", 30, true), usuario("n1", 1, true), usuario("n2", 1, true)]);
    await expect(abrirVagaDemo({ ...params, maxAtivas: 3 })).resolves.toBe(true);
    expect(idsApagados()).toEqual(["velha"]);
  });

  it("conta real não entra na contagem do teto", async () => {
    paginas([usuario("r1", 1, false), usuario("r2", 1, false), usuario("n1", 1, true)]);
    await expect(abrirVagaDemo({ ...params, maxAtivas: 2 })).resolves.toBe(true);
  });
});

describe("apagarContaDemo (rollback)", () => {
  it("apaga a conta recém-criada (com a marca)", async () => {
    await expect(apagarContaDemo("u1")).resolves.toBe(true);
    expect(idsApagados()).toEqual(["u1"]);
  });

  it("recusa conta sem a marca de demo", async () => {
    m.getUserById.mockResolvedValue({ data: { user: { id: "real", app_metadata: {} } }, error: null });
    await expect(apagarContaDemo("real")).resolves.toBe(false);
    expect(m.deleteUser).not.toHaveBeenCalled();
  });

  it("não lança quando a conta não é lida ou não é apagada", async () => {
    m.getUserById.mockResolvedValue({ data: { user: null }, error: { code: "user_not_found" } });
    await expect(apagarContaDemo("x")).resolves.toBe(false);
    m.getUserById.mockResolvedValue({ data: { user: { id: "x", app_metadata: DEMO_VISITANTE } }, error: null });
    m.deleteUser.mockResolvedValue({ error: { code: "falhou" } });
    await expect(apagarContaDemo("x")).resolves.toBe(false);
  });
});
