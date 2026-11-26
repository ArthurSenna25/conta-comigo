import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { atualizarSessao } from "@/lib/db/sessao-proxy";
import { proxy } from "@/proxy";
import { GET } from "./route";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/sessao-proxy", () => ({ atualizarSessao: vi.fn() }));
vi.mock("@/lib/security/modo-mock", () => ({ modoMock: () => false }));

const fetchRpc = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.example");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_teste");
  vi.stubGlobal("fetch", fetchRpc);
  vi.mocked(atualizarSessao).mockResolvedValue({ response: NextResponse.next(), userId: null });
});

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GET /api/saude", () => {
  it("chama a RPC anônima a cada execução e devolve 200 sem cache", async () => {
    fetchRpc.mockImplementation(async () => Response.json(true));

    for (const chamadas of [1, 2]) {
      const resposta = await GET();
      expect(resposta.status).toBe(200);
      expect(resposta.headers.get("cache-control")).toBe("no-store");
      expect(await resposta.json()).toEqual({ ok: true });
      expect(fetchRpc).toHaveBeenCalledTimes(chamadas);
    }

    for (const [url, init] of fetchRpc.mock.calls) {
      expect(String(url)).toBe("https://supabase.example/rest/v1/rpc/keep_alive");
      expect(init).toMatchObject({ cache: "no-store", signal: expect.any(AbortSignal) });
      const headers = new Headers(init?.headers);
      expect(headers.get("apikey")).toBe("sb_publishable_teste");
      expect(headers.has("cookie")).toBe(false);
      expect(headers.get("authorization")).toBe("Bearer sb_publishable_teste");
    }
  });

  it("devolve 503 sem cache nem detalhes em caso de erro do banco", async () => {
    fetchRpc.mockResolvedValueOnce(Response.json({ message: "detalhe interno" }, { status: 500 }));

    const resposta = await GET();
    expect(resposta.status).toBe(503);
    expect(resposta.headers.get("cache-control")).toBe("no-store");
    expect(await resposta.json()).toEqual({ ok: false });
    expect(fetchRpc).toHaveBeenCalledTimes(1);
  });

  it.each([false, null, "true", { ok: true }])("recusa retorno inesperado da RPC (%j)", async (dado) => {
    fetchRpc.mockResolvedValueOnce(Response.json(dado));

    const resposta = await GET();
    expect(resposta.status).toBe(503);
    expect(await resposta.json()).toEqual({ ok: false });
  });

  it("devolve 503 se a configuração do Supabase estiver ausente", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    const resposta = await GET();
    expect(resposta.status).toBe(503);
    expect(await resposta.json()).toEqual({ ok: false });
    expect(fetchRpc).not.toHaveBeenCalled();
  });

  it("passa pelo proxy sem carregar sessão", async () => {
    const resposta = await proxy(new NextRequest("https://app.example/api/saude"));
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
    expect(atualizarSessao).not.toHaveBeenCalled();
  });

  it.each([
    ["POST", "/api/saude"],
    ["GET", "/api/saude/extra"],
    ["GET", "/api/ingest"],
    ["GET", "/api/chat"],
  ])("mantém %s %s protegido mesmo com cabeçalhos de cron", async (method, caminho) => {
    const resposta = await proxy(new NextRequest("https://app.example" + caminho, {
      method,
      headers: { "user-agent": "vercel-cron/1.0", "x-vercel-cron-schedule": "0 12 * * *" },
    }));
    expect(resposta.status).toBe(401);
    expect(atualizarSessao).toHaveBeenCalledOnce();
  });
});
