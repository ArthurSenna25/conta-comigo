import { describe, expect, it } from "vitest";
import { formatarCentavos, formatarSemSimbolo } from "@/components/moeda";
import { VALOR_MAX_CENTAVOS } from "@/lib/contracts/comum";
import { centavosDoTexto, erroFaturamento } from "./faturamento";

describe("faturamento inicial", () => {
  it("colar o teto formatado (10.000.000,00) mantém todos os dígitos e é válido", () => {
    const c = centavosDoTexto("10.000.000,00");
    expect(c).toBe(VALOR_MAX_CENTAVOS);
    expect(erroFaturamento(c)).toBeUndefined();
  });

  it("colar valor formatado comum", () => {
    expect(centavosDoTexto("34.020,00")).toBe(3_402_000);
    expect(centavosDoTexto("1.234,56")).toBe(123_456);
  });

  it("colar valor acima do limite não corta: mantém o valor e acusa erro", () => {
    const c = centavosDoTexto("10.000.000,01");
    expect(c).toBe(VALOR_MAX_CENTAVOS + 1);
    expect(erroFaturamento(c)).toBe(`Informe até ${formatarCentavos(VALOR_MAX_CENTAVOS)}.`);
    expect(erroFaturamento(centavosDoTexto("99.999.999.999,99"))).toBeDefined();
  });

  it("digitar dígito a dígito até o teto e além", () => {
    let texto = "";
    let c = 0;
    for (const d of "1000000000") {
      texto = formatarSemSimbolo(c) === "0,00" ? d : formatarSemSimbolo(c) + d;
      c = centavosDoTexto(texto);
    }
    expect(c).toBe(VALOR_MAX_CENTAVOS);
    expect(erroFaturamento(c)).toBeUndefined();
    c = centavosDoTexto(formatarSemSimbolo(c) + "0");
    expect(c).toBe(VALOR_MAX_CENTAVOS * 10);
    expect(erroFaturamento(c)).toBeDefined();
  });

  it("vazio e zeros à esquerda viram 0", () => {
    expect(centavosDoTexto("")).toBe(0);
    expect(centavosDoTexto("0,00")).toBe(0);
  });
});
