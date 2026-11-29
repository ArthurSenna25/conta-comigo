"use client";

import { entrarComoDemo } from "@/actions/auth";
import { Aviso } from "./campos";
import { useFormularioAcao } from "./use-formulario-acao";

// 04 · "Testar com a conta demo": 56px, raio 16, borda acc 55%, fundo acc 10%, ponto --warn (via before:).
const CLASSE_PADRAO =
  "inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-xl border border-[oklch(0.78_0.12_240/0.55)] " +
  "bg-[oklch(0.78_0.12_240/0.10)] text-base font-bold text-t1 transition-transform duration-150 ease-[var(--ease-cc)] " +
  "hover:bg-[oklch(0.78_0.12_240/0.18)] active:scale-97 aria-disabled:opacity-60 " +
  "before:size-2 before:shrink-0 before:rounded-full before:bg-warn before:content-['']";

interface BotaoDemoProps {
  /** Texto do botão; padrão "Testar com a conta demo". */
  rotulo?: string;
  /** Classes do botão (a landing usa o estilo de vidro). */
  className?: string;
}

/** "Ver demonstração": entra na conta de demo sem pedir e-mail nem senha (credenciais ficam no servidor). */
export function BotaoDemo({ rotulo = "Testar com a conta demo", className = CLASSE_PADRAO }: BotaoDemoProps) {
  const { estado, despachar, aoEnviar, pendente } = useFormularioAcao(entrarComoDemo);
  const erro = !pendente && estado && !estado.ok ? estado.erro : null;

  return (
    <form action={despachar} onSubmit={aoEnviar} aria-busy={pendente} className="flex flex-col gap-3">
      <button type="submit" aria-disabled={pendente} className={className}>
        {pendente ? "Abrindo demonstração…" : rotulo}
      </button>
      {erro && <Aviso alerta>{erro.mensagem}</Aviso>}
    </form>
  );
}
