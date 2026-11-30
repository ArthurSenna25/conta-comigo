import { describe, expect, it } from "vitest";
import { VERSAO_CONSENTIMENTO } from "@/lib/contracts";
import { mockLancamentos } from "@/lib/contracts/mocks";
import {
  DEMOS_ATIVAS_PADRAO,
  DOMINIO_EMAIL_DEMO,
  demoPorVisitanteLigada,
  limiteDemosAtivas,
  linhasDaDemo,
  novasCredenciaisDemo,
} from "./modelo";

describe("demoPorVisitanteLigada", () => {
  it("só o valor exato 1 liga", () => {
    expect(demoPorVisitanteLigada("1")).toBe(true);
    for (const v of [undefined, "", "0", "true", " 1", "1 ", "sim"]) expect(demoPorVisitanteLigada(v)).toBe(false);
  });
});

describe("limiteDemosAtivas", () => {
  it("usa o valor válido e cai no padrão (150) com ausente, zero ou lixo", () => {
    expect(limiteDemosAtivas("40")).toBe(40);
    for (const v of [undefined, "", "0", "-3", "2.5", "1e9", "abc"]) expect(limiteDemosAtivas(v)).toBe(DEMOS_ATIVAS_PADRAO);
    expect(DEMOS_ATIVAS_PADRAO).toBe(150);
  });
});

describe("novasCredenciaisDemo", () => {
  it("e-mail demo-<uuid>@demo.invalid único e senha longa aleatória", () => {
    const a = novasCredenciaisDemo();
    const b = novasCredenciaisDemo();
    expect(a.email).toMatch(new RegExp(`^demo-[0-9a-f-]{36}@${DOMINIO_EMAIL_DEMO.replace(".", "\\.")}$`));
    expect(a.email).not.toBe(b.email);
    expect(a.senha.length).toBeGreaterThanOrEqual(40);
    expect(a.senha).not.toBe(b.senha);
  });
});

describe("linhasDaDemo", () => {
  it("perfil, 30 lançamentos e os 3 aceites vigentes, todos do usuário e na versão atual", () => {
    const l = linhasDaDemo("u1");
    expect(mockLancamentos).toHaveLength(30);
    expect(l.lancamentos).toHaveLength(30);
    expect(l.perfil).toMatchObject({ user_id: "u1", nome_negocio: "Loja da Marta Modas" });
    expect(l.lancamentos.every((x) => x.user_id === "u1" && x.documento_id === null)).toBe(true);
    expect(l.consentimentos.map((c) => c.finalidade).sort()).toEqual(["envio_ia", "privacidade", "termos_uso"]);
    expect(l.consentimentos.every((c) => c.user_id === "u1" && c.versao === VERSAO_CONSENTIMENTO)).toBe(true);
  });
});
