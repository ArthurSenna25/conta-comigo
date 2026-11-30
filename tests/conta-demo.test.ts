// A conta de demo é compartilhada: trocar e-mail/senha e excluir conta NÃO valem para ela. Hoje nenhuma
// action faz isso; esta rede de segurança falha no dia em que alguém criar uma sem chamar o bloqueio.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const RAIZES = ["app", "actions", "components", "lib"];
// Operações de conta do Supabase Auth (admin ou do usuário): trocar e-mail/senha, excluir, redefinir senha.
const OPERACAO_DE_CONTA = /\.(updateUser|deleteUser|resetPasswordForEmail)\s*\(/;

const norm = (p: string) => p.replaceAll("\\", "/");
const semComentarios = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

function fontes(raiz: string): string[] {
  return readdirSync(raiz, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
    .map((f) => norm(join(raiz, f)));
}

/**
 * Único módulo que pode chamar `.deleteUser(`: apaga SÓ contas com app_metadata.demo === true (confere por
 * getUserById antes), na limpeza da demo por visitante. Em qualquer outro arquivo, excluir usuário é violação,
 * mesmo com bloqueioDaContaDemo(). Acrescentar arquivo aqui exige o mesmo nível de justificativa.
 */
const PODE_APAGAR_USUARIO = ["lib/db/demo-admin.ts"];
const APAGAR_USUARIO = /\.deleteUser\s*\(/;
const OUTRA_OPERACAO_DE_CONTA = /\.(updateUser|resetPasswordForEmail)\s*\(/;

/** Arquivo que mexe na conta do usuário sem chamar bloqueioDaContaDemo(). */
function semBloqueio(fonte: string, arquivo = ""): boolean {
  const codigo = semComentarios(fonte);
  const regra = PODE_APAGAR_USUARIO.includes(arquivo) ? OUTRA_OPERACAO_DE_CONTA : OPERACAO_DE_CONTA;
  return regra.test(codigo) && !/\bbloqueioDaContaDemo\s*\(/.test(codigo);
}

/** `.deleteUser(` fora da lista autorizada (o bloqueio da demo não livra: a regra é só o módulo da demo apagar). */
function apagaUsuarioForaDaLista(fonte: string, arquivo: string): boolean {
  return APAGAR_USUARIO.test(semComentarios(fonte)) && !PODE_APAGAR_USUARIO.includes(arquivo);
}

describe("conta de demo: operações de conta exigem bloqueioDaContaDemo()", () => {
  it("nenhum arquivo troca e-mail/senha ou exclui conta sem chamar o bloqueio", () => {
    const violacoes = RAIZES.filter((r) => existsSync(r))
      .flatMap(fontes)
      .filter((arq) => semBloqueio(readFileSync(arq, "utf8"), arq));
    expect(violacoes).toEqual([]);
  });

  it("nenhum arquivo além de lib/db/demo-admin.ts usa deleteUser", () => {
    const violacoes = RAIZES.filter((r) => existsSync(r))
      .flatMap(fontes)
      .filter((arq) => apagaUsuarioForaDaLista(readFileSync(arq, "utf8"), arq));
    expect(violacoes).toEqual([]);
  });

  it("a lista autorizada não está velha: o módulo existe e ainda usa deleteUser", () => {
    for (const arq of PODE_APAGAR_USUARIO) {
      expect(existsSync(arq)).toBe(true);
      expect(APAGAR_USUARIO.test(readFileSync(arq, "utf8"))).toBe(true);
    }
  });

  it("o detector de deleteUser libera só o módulo autorizado, mesmo com bloqueio em outro arquivo", () => {
    const apagar = "await admin.auth.admin.deleteUser(id);";
    expect(apagaUsuarioForaDaLista(apagar, "lib/db/demo-admin.ts")).toBe(false);
    expect(apagaUsuarioForaDaLista(apagar, "actions/outro.ts")).toBe(true);
    expect(apagaUsuarioForaDaLista(`bloqueioDaContaDemo(d);\n${apagar}`, "actions/outro.ts")).toBe(true);
    expect(apagaUsuarioForaDaLista("// deleteUser(", "actions/outro.ts")).toBe(false);
    // o módulo autorizado continua sujeito ao bloqueio para as outras operações de conta
    expect(semBloqueio("await db.auth.updateUser({});", "lib/db/demo-admin.ts")).toBe(true);
    expect(semBloqueio(apagar, "lib/db/demo-admin.ts")).toBe(false);
  });

  it("o detector pega operação de conta sem bloqueio e aceita com bloqueio ou só em comentário", () => {
    expect(semBloqueio("await db.auth.updateUser({ password: nova });")).toBe(true);
    expect(semBloqueio("await admin.auth.admin.deleteUser(id);")).toBe(true);
    expect(semBloqueio("await db.auth.resetPasswordForEmail(email);")).toBe(true);
    expect(semBloqueio("const b = bloqueioDaContaDemo(demo);\nawait db.auth.updateUser({ password: nova });")).toBe(false);
    expect(semBloqueio("// depois chame auth.updateUser(\nexport const x = 1;")).toBe(false);
    expect(semBloqueio("await db.auth.signOut();")).toBe(false);
  });
});
