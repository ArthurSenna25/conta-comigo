import { beforeEach, describe, expect, it, vi } from "vitest";
import { abrirDemoDoVisitante } from "./demo-visitante";

const m = vi.hoisted(() => ({
  getClaims: vi.fn(),
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  abrirVagaDemo: vi.fn(),
  criarUsuarioDemo: vi.fn(),
  apagarContaDemo: vi.fn(),
  gravarLinhasDemo: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/cliente-servidor", () => ({
  criarClienteServidor: async () => ({
    auth: { getClaims: m.getClaims, getUser: m.getUser, signInWithPassword: m.signInWithPassword, signOut: m.signOut },
  }),
}));
vi.mock("@/lib/db/demo-admin", () => ({
  ErroDemoAdmin: class extends Error {
    constructor(readonly motivo: string) {
      super("x");
    }
  },
  abrirVagaDemo: m.abrirVagaDemo,
  criarUsuarioDemo: m.criarUsuarioDemo,
  apagarContaDemo: m.apagarContaDemo,
}));
vi.mock("@/lib/db/demo-linhas", () => ({ gravarLinhasDemo: m.gravarLinhasDemo }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  m.getClaims.mockResolvedValue({ data: { claims: { sub: "outro" } } });
  m.getUser.mockResolvedValue({ data: { user: { id: "vivo" } }, error: null });
  m.abrirVagaDemo.mockResolvedValue(true);
  m.criarUsuarioDemo.mockResolvedValue("u1");
  m.signInWithPassword.mockResolvedValue({ error: null });
  m.signOut.mockResolvedValue({ error: null });
  m.gravarLinhasDemo.mockResolvedValue(undefined);
  m.apagarContaDemo.mockResolvedValue(true);
  vi.stubEnv("DEMO_MAX_ATIVOS", "");
});

describe("abrirDemoDoVisitante", () => {
  it("cria o usuário, entra com a senha gerada e grava perfil, lançamentos e aceites do usuário criado", async () => {
    const r = await abrirDemoDoVisitante();
    expect(r).toEqual({ ok: true, dados: null });
    const [email, senha] = m.criarUsuarioDemo.mock.calls[0];
    expect(email).toMatch(/^demo-[0-9a-f-]{36}@demo\.invalid$/);
    expect(senha.length).toBeGreaterThanOrEqual(40);
    expect(m.signInWithPassword).toHaveBeenCalledWith({ email, password: senha });
    const linhas = m.gravarLinhasDemo.mock.calls[0][1];
    expect(linhas.lancamentos).toHaveLength(30);
    expect(linhas.consentimentos).toHaveLength(3);
    expect(linhas.perfil.user_id).toBe("u1");
    expect(m.apagarContaDemo).not.toHaveBeenCalled();
  });

  it("usa DEMO_MAX_ATIVOS (padrão 150), 12 h e 20 por rodada na limpeza", async () => {
    await abrirDemoDoVisitante();
    expect(m.abrirVagaDemo).toHaveBeenCalledWith({ maxAtivas: 150, idadeOrfaMs: 12 * 3_600_000, maxPorRodada: 20 });
    vi.stubEnv("DEMO_MAX_ATIVOS", "7");
    await abrirDemoDoVisitante();
    expect(m.abrirVagaDemo).toHaveBeenLastCalledWith(expect.objectContaining({ maxAtivas: 7 }));
  });

  it("já é demo: só segue, sem limpar nem criar outra conta", async () => {
    m.getClaims.mockResolvedValue({ data: { claims: { app_metadata: { demo: true } } } });
    expect(await abrirDemoDoVisitante()).toEqual({ ok: true, dados: null });
    expect(m.abrirVagaDemo).not.toHaveBeenCalled();
    expect(m.criarUsuarioDemo).not.toHaveBeenCalled();
  });

  it("sessão de demo cuja conta já foi apagada (JWT ainda válido): encerra a sessão morta e abre uma demo nova", async () => {
    m.getClaims.mockResolvedValue({ data: { claims: { app_metadata: { demo: true } } } });
    m.getUser.mockResolvedValue({ data: { user: null }, error: { code: "user_not_found" } });
    expect(await abrirDemoDoVisitante()).toEqual({ ok: true, dados: null });
    expect(m.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(m.criarUsuarioDemo).toHaveBeenCalledTimes(1);
  });

  it("teto cheio: erro amigável e NENHUMA conta criada", async () => {
    m.abrirVagaDemo.mockResolvedValue(false);
    const r = await abrirDemoDoVisitante();
    expect(r).toMatchObject({
      ok: false,
      erro: { mensagem: "Muitas demonstrações abertas agora. Tente de novo em alguns minutos." },
    });
    expect(m.criarUsuarioDemo).not.toHaveBeenCalled();
  });

  it("falha fechada: sem contagem de demos (listar falhou) não cria conta", async () => {
    m.abrirVagaDemo.mockRejectedValue(new Error("rede"));
    const r = await abrirDemoDoVisitante();
    expect(r).toMatchObject({ ok: false, erro: { codigo: "interno" } });
    expect(m.criarUsuarioDemo).not.toHaveBeenCalled();
  });

  it("não conseguiu criar o usuário: erro amigável, sem rollback a fazer", async () => {
    m.criarUsuarioDemo.mockRejectedValue(new Error("falhou"));
    expect(await abrirDemoDoVisitante()).toMatchObject({ ok: false });
    expect(m.signInWithPassword).not.toHaveBeenCalled();
    expect(m.apagarContaDemo).not.toHaveBeenCalled();
  });

  it("rollback: login falhou depois de criar => apaga o usuário e devolve erro amigável", async () => {
    m.signInWithPassword.mockResolvedValue({ error: { code: "over_request_rate_limit" } });
    const r = await abrirDemoDoVisitante();
    expect(r).toMatchObject({ ok: false, erro: { mensagem: "A demonstração não está disponível agora. Tente de novo mais tarde." } });
    expect(m.gravarLinhasDemo).not.toHaveBeenCalled();
    expect(m.apagarContaDemo).toHaveBeenCalledWith("u1");
  });

  it("rollback: gravar dados falhou => sai da sessão, apaga o usuário e devolve erro amigável", async () => {
    m.gravarLinhasDemo.mockRejectedValue(new Error("falha ao gravar lancamentos (42501)"));
    const r = await abrirDemoDoVisitante();
    expect(r).toMatchObject({ ok: false, erro: { codigo: "interno" } });
    expect(m.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(m.apagarContaDemo).toHaveBeenCalledWith("u1");
  });

  it("rollback que também falha não lança (a limpeza de 12 h pega depois)", async () => {
    m.gravarLinhasDemo.mockRejectedValue(new Error("x"));
    m.apagarContaDemo.mockRejectedValue(new Error("rede"));
    m.signOut.mockRejectedValue(new Error("rede"));
    await expect(abrirDemoDoVisitante()).resolves.toMatchObject({ ok: false });
  });

  it("não registra e-mail nem senha no log", async () => {
    m.gravarLinhasDemo.mockRejectedValue(new Error("falha ao gravar perfis (23505)"));
    await abrirDemoDoVisitante();
    const [email, senha] = m.criarUsuarioDemo.mock.calls[0];
    const log = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(log).not.toContain(email);
    expect(log).not.toContain(senha);
  });
});
