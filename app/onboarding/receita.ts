/** Texto do faturamento inicial → centavos; NaN se inválido. Lógica da main, sem mudança. */
export function paraCentavos(entrada: FormDataEntryValue | null) {
  if (entrada !== null && typeof entrada !== "string") return NaN;
  const valor = entrada?.trim();
  if (!valor) return 0;

  // Aceita a vírgula brasileira e o ponto decimal de alguns teclados. Não arredonda valores.
  const brasileiro = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(valor);
  const decimalComPonto = /^\d+\.\d{1,2}$/.test(valor);
  if (!brasileiro && !decimalComPonto) return NaN;

  const [reais, centavos = ""] = brasileiro
    ? valor.replaceAll(".", "").split(",")
    : valor.split(".");
  return Number(reais + centavos.padEnd(2, "0"));
}
