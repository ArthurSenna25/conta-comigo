// entrarComoDemo e sair com e sem DEMO_POR_VISITANTE. Desligada, o fluxo da conta compartilhada fica idêntico.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { entrarComoDemo, sair } from "./auth";

const m = vi.hoisted(() => ({
  getClaims: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  abrirDemoDoVisitante: vi.fn(),
  deleteUser: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (destino: string) => {
    throw new Error(`REDIRECT:${destino}`);
  },
}));
vi.mock("@/lib/db/cliente-servidor", () => ({
  criarClienteServidor: async () => ({
    auth: { getClaims: m.getClaims, signInWithPassword: m.signInWithPassword, signOut: m.signOut, admin: { deleteUser: m.deleteUser } },
  }),
}));
vi.mock("./demo-visitante", () => ({ abrirDemoDoVisitante: m.abrirDemoDoVisitante }));
vi.mock("./sessao", () => ({ exigirAcesso: vi.fn() }));
vi.mock("@/lib/db/consentimento", () => ({ listarAceites: vi.fn(), registrarAceites: vi.fn() }));

const demo = { data: { claims: { app_metadata: { demo: true } } } };
const comum = { data: { claims: { sub: "u" } } };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "false");
  vi.stubEnv("DEMO_EMAIL", "demo@exemplo.com");
  vi.stubEnv("DEMO_PASSWORD", "senha-da-demo");
  vi.stubEnv("DEMO_POR_VISITANTE", "");
  m.getClaims.mockResolvedValue(comum);
  m.signInWithPassword.mockResolvedValue({ error: null });
  m.signOut.mockResolvedValue({ error: null });
});

describe("entrarComoDemo", () => {
  it("flag desligada: mantém o fluxo antigo (login com DEMO_EMAIL/DEMO_PASSWORD, sem tocar na demo por visitante)", async () => {
    await expect(entrarComoDemo()).rejects.toThrow("REDIRECT:/painel");
    expect(m.signInWithPassword).toHaveBeenCalledWith({ email: "demo@exemplo.com", password: "senha-da-demo" });
    expect(m.abrirDemoDoVisitante).not.toHaveBeenCalled();
  });

  it.each(["0", "true", " 1"])("flag com valor %j também mantém o fluxo antigo", async (valor) => {
    vi.stubEnv("DEMO_POR_VISITANTE", valor);
    await expect(entrarComoDemo()).rejects.toThrow("REDIRECT:/painel");
    expect(m.abrirDemoDoVisitante).not.toHaveBeenCalled();
  });

  it("flag desligada e login antigo falhando: mesma mensagem genérica de antes", async () => {
    m.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials" } });
    expect(await entrarComoDemo()).toEqual({
      ok: false,
      erro: { codigo: "interno", mensagem: "A demonstração não está disponível agora. Tente de novo mais tarde." },
    });
  });

  it("flag ligada: delega à demo por visitante e vai ao painel, sem usar DEMO_EMAIL", async () => {
    vi.stubEnv("DEMO_POR_VISITANTE", "1");
    vi.stubEnv("DEMO_EMAIL", "");
    m.abrirDemoDoVisitante.mockResolvedValue({ ok: true, dados: null });
    await expect(entrarComoDemo()).rejects.toThrow("REDIRECT:/painel");
    expect(m.signInWithPassword).not.toHaveBeenCalled();
  });

  it("flag ligada e erro da demo (ex.: teto cheio): devolve o erro, sem redirecionar", async () => {
    vi.stubEnv("DEMO_POR_VISITANTE", "1");
    const erro = { ok: false, erro: { codigo: "interno", mensagem: "Muitas demonstrações abertas agora. Tente de novo em alguns minutos." } };
    m.abrirDemoDoVisitante.mockResolvedValue(erro);
    await expect(entrarComoDemo()).resolves.toEqual(erro);
  });
});

describe("sair", () => {
  it("flag ligada + conta demo: só signOut e landing, NÃO apaga a conta (preserva ai_usage e a cota global)", async () => {
    vi.stubEnv("DEMO_POR_VISITANTE", "1");
    m.getClaims.mockResolvedValue(demo);
    await expect(sair()).rejects.toThrow("REDIRECT:/");
    expect(m.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(m.deleteUser).not.toHaveBeenCalled();
  });

  it("flag ligada + usuário comum: comportamento de sempre (/entrar)", async () => {
    vi.stubEnv("DEMO_POR_VISITANTE", "1");
    await expect(sair()).rejects.toThrow("REDIRECT:/entrar");
    expect(m.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("flag desligada + conta demo compartilhada: comportamento de sempre (/entrar)", async () => {
    m.getClaims.mockResolvedValue(demo);
    await expect(sair()).rejects.toThrow("REDIRECT:/entrar");
    expect(m.deleteUser).not.toHaveBeenCalled();
  });
});
