"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { TelaCelular } from "./celular";

interface CelularAdiadoProps {
  tela: TelaCelular;
  className?: string;
}

/**
 * As telas dos passos são ilustrações decorativas (`aria-hidden` + `inert`). Mantemos a caixa no HTML para evitar
 * CLS e carregamos o conteúdo visual em um chunk ocioso; o texto que explica cada passo permanece no servidor.
 */
export function CelularAdiado({ tela, className = "" }: CelularAdiadoProps) {
  const [Conteudo, setConteudo] = useState<((props: { tela: TelaCelular }) => ReactNode) | null>(null);

  useEffect(() => {
    let ativo = true;
    let cancelar = () => {};
    const carregar = () => {
      import("./celular-conteudo")
        .then(({ CelularConteudo }) => {
          if (ativo) setConteudo(() => CelularConteudo);
        })
        .catch(() => {});
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(carregar, { timeout: 2000 });
      cancelar = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(carregar, 200);
      cancelar = () => window.clearTimeout(id);
    }
    return () => {
      ativo = false;
      cancelar();
    };
  }, []);

  return (
    <div className={`celular ${className}`} aria-hidden="true" inert>
      <div className="celular-tela">{Conteudo ? <Conteudo tela={tela} /> : null}</div>
    </div>
  );
}
