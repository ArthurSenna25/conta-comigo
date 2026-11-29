import { describe, expect, it } from "vitest";
import { paraCentavos } from "@/app/onboarding/receita";
import { PerfilInput } from "@/lib/contracts/perfil";

const base = { nomeNegocio: "N", atividade: "servicos", uf: "SP", municipio: "SP", dataAbertura: "2024-01-15", ehMei: true };
const aceita = (c: number) => PerfilInput.safeParse({ ...base, receitaInicialCentavos: c }).success;

describe("paraCentavos + contrato", () => {
  it.each([
    ["12,30", 1230], ["12,3", 1230], ["1.234,56", 123456], ["81.000,00", 8_100_000],
    ["10.000.000,00", 1_000_000_000], ["400", 40000], ["", 0],
  ])("%j vira %d centavos e é aceito", (entrada, centavos) => {
    expect(paraCentavos(entrada)).toBe(centavos);
    expect(aceita(paraCentavos(entrada))).toBe(true);
  });

  it.each(["-10,50", "abc", "1,234", "1e3"])("%j vira NaN e é rejeitado", (entrada) => {
    expect(paraCentavos(entrada)).toBeNaN();
    expect(aceita(paraCentavos(entrada))).toBe(false);
  });

  it("acima do teto é rejeitado, sem cortar", () => {
    expect(paraCentavos("10.000.001,00")).toBe(1_000_000_100);
    expect(aceita(paraCentavos("10.000.001,00"))).toBe(false);
  });
});
