import { CelularConteudo } from "./celular-conteudo";

/**
 * Celular da landing: ilustração estática das telas do app com dados de EXEMPLO (07-ASSETS-E-DADOS.md).
 * Desenhado em 390×844 e reduzido por `transform: scale(var(--s))` (landing.css), então a caixa
 * externa tem tamanho fixo e não causa CLS. É decorativo: `inert` + `aria-hidden`.
 */
export type TelaCelular = "painel" | "adicionar" | "lendo" | "conferir" | "confirmado";

export function Celular({ tela, className = "" }: { tela: TelaCelular; className?: string }) {
  return (
    <div className={`celular ${className}`} aria-hidden="true" inert>
      <div className="celular-tela"><CelularConteudo tela={tela} /></div>
    </div>
  );
}
