/** Lógica pura do tour do painel (03-COMPONENTES.md § Tour guiado). Sem DOM: o componente só mede e liga ao localStorage. */

export const CHAVE_TOUR_VISTO = "cc:tour-painel-visto";

export interface Dica {
  /** Seletor do elemento real que o recorte destaca. */
  alvo: string;
  titulo: string;
  corpo: string;
}

/** Textos do protótipo, corrigidos onde prometiam o que o app não faz (a IA só sugere; fonte só quando existe). */
export const DICAS: readonly Dica[] = [
  {
    alvo: "#limite",
    titulo: "Este é o seu Fio do Limite",
    corpo: "Ele anda conforme você fatura. Verde é folga, âmbar é atenção, vermelho é passou do teto do MEI.",
  },
  {
    alvo: "[data-fab]",
    titulo: "Tudo começa no Adicionar",
    corpo: "Foto, print, áudio ou texto. A IA só sugere um rascunho; quem confirma é você.",
  },
  {
    alvo: 'nav[aria-label="Principal"] a[href="/chat"]',
    titulo: "Dúvida? Pergunte no chat",
    corpo: "Respostas curtas. Quando há uma fonte legal, ela aparece na resposta. Não substitui um contador.",
  },
];

/** Abre sozinho só se este aparelho ainda não viu o tour. */
export function abrirSozinho(visto: boolean): boolean {
  return !visto;
}

/** Conta real: 1ª vez por aparelho, marca ao abrir. Demo: só marca quando a pessoa pula ou termina. */
export function marcarAoAbrir(demo: boolean): boolean {
  return !demo;
}

/** Índice da próxima dica, ou null quando acabou. */
export function proximaDica(indice: number, total: number = DICAS.length): number | null {
  return indice + 1 < total ? indice + 1 : null;
}

export function rotuloAvancar(indice: number, total: number = DICAS.length): string {
  return indice >= total - 1 ? "Começar a usar" : "Próxima dica";
}

/** Alvo na metade de cima da tela: cartão embaixo; senão (FAB, tab bar) cartão acima do alvo. */
export function ladoDoCartao(alvo: { top: number; bottom: number }, alturaTela: number): "abaixo" | "acima" {
  return (alvo.top + alvo.bottom) / 2 < alturaTela / 2 ? "abaixo" : "acima";
}
