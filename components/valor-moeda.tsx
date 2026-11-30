import type { CSSProperties } from "react";
import { ContadorMoeda } from "./contador-moeda";
import { formatarCentavos } from "./moeda";

export interface ValorMoedaProps {
  centavos: number;
  sinal?: "entrada" | "saida";
  tamanho?: "sm" | "md" | "lg" | "hero";
  /** Conta de 0 até o valor (1100ms easeOutQuart). Reduced motion mostra direto. */
  contar?: boolean;
  className?: string;
}

const TAMANHO = {
  sm: "text-base font-bold",
  md: "text-lg font-bold",
  lg: "text-[28px] font-extrabold tracking-[-0.02em]",
  // 52px no máximo; encolhe pela largura do contêiner. --cqi-hero vem de cqiDoHeroi (depende do tamanho do texto).
  hero: "text-[length:min(52px,calc(var(--cqi-hero)*1cqi))] leading-none font-extrabold tracking-[-0.035em]",
} as const;

/** "R$ 84.240,00" (12 caracteres) mede ~6,1× a fonte: 15,5cqi enche o contêiner. Cada caractere a mais encolhe na mesma proporção. */
const CQI_BASE = 15.5;
const CARACTERES_BASE = 12;

/**
 * Fonte do herói em cqi, para o valor caber inteiro na largura do cartão (nunca corta dígito nem usa reticências).
 * O "+ 1" é folga de segurança: dígitos são mais largos que "." e ",", e a fonte de fallback (antes do Figtree/Manrope
 * carregar) tem outra métrica. Valores de até 11 caracteres seguem em 15,5cqi.
 */
export function cqiDoHeroi(texto: string): number {
  return Math.min(CQI_BASE, (CQI_BASE * CARACTERES_BASE) / (texto.length + 1));
}

/** Prefixo do sinal: entrada "+ ", saída "− " (U+2212). Com sinal, o valor é sempre absoluto. */
export function textoValor(centavos: number, sinal?: ValorMoedaProps["sinal"]): string {
  if (!sinal) return formatarCentavos(centavos);
  return `${sinal === "entrada" ? "+" : "−"} ${formatarCentavos(Math.abs(centavos))}`;
}

export function ValorMoeda({ centavos, sinal, tamanho = "md", contar = false, className = "" }: ValorMoedaProps) {
  const cor = sinal === "entrada" ? "text-ok" : "text-t1";
  const classes = `num whitespace-nowrap ${TAMANHO[tamanho]} ${cor} ${className}`;
  const valor =
    contar && !sinal ? (
      <ContadorMoeda centavos={centavos} className={classes} />
    ) : (
      <span className={classes}>{textoValor(centavos, sinal)}</span>
    );
  // O herói ocupa a linha toda para o tamanho acompanhar a largura do cartão.
  if (tamanho !== "hero") return valor;
  const estilo = { "--cqi-hero": cqiDoHeroi(textoValor(centavos, sinal)) } as CSSProperties;
  return (
    <span className="block [container-type:inline-size]" style={estilo}>
      {valor}
    </span>
  );
}
