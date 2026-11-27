/** Lógica pura do cartão "Comece por aqui" (só conta demo). Sem DOM: o componente só liga isto ao localStorage. */

export const CHAVE_GUIA_PULADO = "cc:guia-demo-pulado";

/** Só a demo vê o guia, e só enquanto este aparelho não o pulou. */
export function mostrarGuiaDemo({ demo, pulou }: { demo: boolean; pulou: boolean }): boolean {
  return demo && !pulou;
}

export interface PassoGuia {
  texto: string;
  /** Link opcional; o texto do passo é o próprio link. */
  href?: string;
}

export const PASSOS_GUIA: readonly PassoGuia[] = [
  { texto: "Veja o limite anual do MEI e quanto já foi usado.", href: "#limite" },
  { texto: "Adicione um lançamento por texto, foto, print ou áudio.", href: "/adicionar" },
  { texto: "Confira o rascunho da IA e confirme. A IA só sugere; quem confirma é você." },
  { texto: "Veja o DAS do mês e os alertas, logo abaixo no painel." },
  { texto: "Pergunte no chat. Quando há uma fonte legal, ela aparece na resposta.", href: "/chat" },
];
