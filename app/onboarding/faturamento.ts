import { formatarCentavos } from "@/components/moeda";
import { VALOR_MAX_CENTAVOS } from "@/lib/contracts/comum";

/** Texto do campo (digitado ou colado, com ou sem pontos e vírgula) → centavos. Nunca descarta dígitos. */
export function centavosDoTexto(texto: string): number {
  const digitos = texto.replace(/\D/g, "").replace(/^0+/, "");
  return Math.min(Number(digitos || 0), Number.MAX_SAFE_INTEGER);
}

/** Mensagem quando o valor passa do teto do contrato; `undefined` se está dentro do limite. */
export function erroFaturamento(centavos: number): string | undefined {
  return centavos > VALOR_MAX_CENTAVOS ? `Informe até ${formatarCentavos(VALOR_MAX_CENTAVOS)}.` : undefined;
}
