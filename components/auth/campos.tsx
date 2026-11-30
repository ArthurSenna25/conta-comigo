import type { InputHTMLAttributes } from "react";

type CampoProps = InputHTMLAttributes<HTMLInputElement> & { id: string; rotulo: string; erro?: string; dica?: string };

/** Classes do campo (03 · Input): 52px, raio 14, --s2, foco com halo. Sem transição de cor (06). */
export const CLASSE_ENTRADA =
  "h-[52px] w-full min-w-0 rounded-[14px] border border-line-strong bg-s2 px-4 text-base font-medium text-t1 " +
  "placeholder:text-t3 focus-visible:border-ring focus-visible:shadow-[0_0_0_4px_var(--ring-halo)] focus-visible:outline-none " +
  "aria-[invalid=true]:border-err";

/**
 * Campo de data no iOS/WebKit: sem isso o controle nativo ignora width/min-width e passa da borda do cartão.
 * block + max-w-full + appearance-none prendem a caixa; o valor interno perde o min-width que o empurra.
 * Vale para qualquer input type="date" (Campo usa sozinho; telas com input próprio importam esta classe).
 * `campo-data` é o gancho do bloco só-iOS de globals.css, que recentraliza o valor na vertical (o `block` daqui
 * troca o display padrão do WebKit e deixava a data colada no topo).
 */
export const CLASSE_DATA =
  "campo-data block max-w-full appearance-none text-left " +
  "[&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-date-and-time-value]:text-left";

export const CLASSE_ROTULO = "text-sm font-semibold text-t2";
export const CLASSE_ERRO = "text-sm font-semibold text-err";

/** Campo de texto: rótulo visível, 16px (sem zoom no iOS), alvo de 52px, erro anunciado ao leitor de tela. */
export function Campo({ id, rotulo, erro, dica, ...entrada }: CampoProps) {
  const descricoes = [dica ? `${id}-dica` : null, erro ? `${id}-erro` : null].filter(Boolean).join(" ") || undefined;
  return (
    // min-w-0: filho de grid/flex não pode crescer além da coluna só porque o campo tem largura intrínseca grande
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={CLASSE_ROTULO}>
        {rotulo}
      </label>
      <input
        {...entrada}
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricoes}
        className={entrada.type === "date" ? `${CLASSE_ENTRADA} ${CLASSE_DATA}` : CLASSE_ENTRADA}
      />
      {dica && (
        <p id={`${id}-dica`} className="text-sm text-t3">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className={CLASSE_ERRO}>
          {erro}
        </p>
      )}
    </div>
  );
}

/**
 * Mensagem geral do formulário. Só vira alerta (anunciado) quando NÃO há erro de campo: com campos
 * inválidos a mensagem do campo já é anunciada pelo aria-describedby e o aviso duplicaria a fala.
 */
export function Aviso({ children, alerta }: { children: React.ReactNode; alerta: boolean }) {
  return (
    <p
      role={alerta ? "alert" : undefined}
      className="rounded-[14px] border border-[color-mix(in_oklch,var(--err)_55%,transparent)] bg-[color-mix(in_oklch,var(--err)_12%,var(--s1))] px-4 py-3 text-[15px] leading-[1.45] font-semibold text-err"
    >
      {children}
    </p>
  );
}

/**
 * `aria-disabled` em vez de `disabled`: o botão desabilitado perde o foco no Chrome e no Safari e o
 * usuário de teclado voltaria ao topo da página. O envio duplo é barrado em `useFormularioAcao`.
 * Visual do CTA (03): 56px, raio 16, 17/700; carregando mantém a largura e mostra spinner + gerúndio.
 */
export function BotaoEnviar({ pendente, children }: { pendente: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      aria-disabled={pendente}
      className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-acc px-5 text-[17px] font-bold text-on-acc transition-transform duration-150 ease-[var(--ease-cc)] hover:brightness-108 active:scale-97 active:brightness-92 aria-disabled:cursor-wait aria-disabled:active:scale-100"
    >
      {pendente ? (
        <>
          <span aria-hidden="true" className="size-4 animate-[cc-spin_.8s_linear_infinite] rounded-full border-2 border-current border-r-transparent" />
          Aguarde
        </>
      ) : (
        children
      )}
    </button>
  );
}
