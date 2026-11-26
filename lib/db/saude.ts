import "server-only";
import { createClient } from "@supabase/supabase-js";
import { configSupabase } from "./config";

/** Sonda anônima, independente de cookies e da sessão da requisição. */
export async function consultarSaude(): Promise<boolean> {
  const { url, chave } = configSupabase();
  const db = createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    db: { retry: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });

  const { data, error } = await db.rpc("keep_alive").abortSignal(AbortSignal.timeout(5_000));
  return !error && data === true;
}
