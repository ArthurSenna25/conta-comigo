"use client";

import { useState, type InputHTMLAttributes } from "react";
import { CLASSE_ERRO, CLASSE_ROTULO } from "./campos";

type CampoSenhaProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  rotulo: string;
  erro?: string;
  /** Cadastro: mostra "Faltam N caracteres." até o mínimo e depois "Senha boa." (04 · Cadastrar). */
  contarMinimo?: number;
};

/**
 * Campo de senha com "Mostrar"/"Ocultar" (04). Só apresentação: a regra da senha continua no servidor.
 * A dica não usa aria-live para o leitor de tela não falar a cada tecla; o erro do servidor a substitui.
 */
export function CampoSenha({ id, rotulo, erro, contarMinimo, onChange, ...entrada }: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false);
  const [tamanho, setTamanho] = useState(0);
  const faltam = contarMinimo ? contarMinimo - tamanho : 0;
  const dica = contarMinimo ? (faltam > 0 ? `Faltam ${faltam} ${faltam === 1 ? "caractere" : "caracteres"}.` : "Senha boa.") : null;
  const descricoes = [dica && !erro ? `${id}-dica` : null, erro ? `${id}-erro` : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={CLASSE_ROTULO}>
        {rotulo}
      </label>
      <div
        className={`flex h-[52px] items-center rounded-[14px] border bg-s2 pr-1.5 pl-4 focus-within:border-ring focus-within:shadow-[0_0_0_4px_var(--ring-halo)] ${erro ? "border-err" : "border-line-strong"}`}
      >
        <input
          {...entrada}
          id={id}
          type={visivel ? "text" : "password"}
          onChange={(e) => {
            setTamanho(e.target.value.length);
            onChange?.(e);
          }}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricoes}
          className="h-full min-w-0 flex-1 bg-transparent text-base font-medium text-t1 placeholder:text-t3 focus-visible:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-controls={id}
          className="min-h-11 shrink-0 rounded-sm px-3 text-sm font-semibold text-acc-ink hover:bg-[var(--acc-a10)]"
        >
          {visivel ? "Ocultar" : "Mostrar"}
        </button>
      </div>
      {erro ? (
        <p id={`${id}-erro`} className={CLASSE_ERRO}>
          {erro}
        </p>
      ) : (
        dica && (
          <p id={`${id}-dica`} className={`text-sm ${faltam > 0 ? "text-t3" : "text-ok"}`}>
            {dica}
          </p>
        )
      )}
    </div>
  );
}
