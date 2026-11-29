"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CHAVE_GUIA_PULADO, mostrarGuiaDemo, PASSOS_GUIA } from "./guia-demo-regras";

/** localStorage pode lançar (Safari privado, cookies bloqueados): nunca quebra, cai em "não pulou". */
function lerPulou(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_GUIA_PULADO) === "1";
  } catch {
    return false;
  }
}

/** Sem storage utilizável, o "pulou" vale só até recarregar. */
let pulouNaSessao = false;
const ouvintes = new Set<() => void>();

function gravarPulou(): void {
  pulouNaSessao = true;
  try {
    window.localStorage.setItem(CHAVE_GUIA_PULADO, "1");
  } catch {
    // ver pulouNaSessao
  }
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar: () => void): () => void {
  ouvintes.add(avisar);
  return () => ouvintes.delete(avisar);
}

const lerAgora = () => pulouNaSessao || lerPulou();

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Guia de 1 minuto para jurados. Só aparece na demo; <details> deixa recolher sem JS (fechado ocupa 1 linha de 44px). */
export function GuiaDemo({ demo }: { demo: boolean }) {
  const pulou = useSyncExternalStore(assinar, lerAgora, () => false);

  if (!mostrarGuiaDemo({ demo, pulou })) return null;

  return (
    <section
      aria-labelledby="titulo-guia"
      className="rounded-2xl border"
      style={{ background: "var(--acc-a10)", borderColor: "var(--acc-a40)" }}
    >
      <details open className="group">
        <summary className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 ${FOCO}`}>
          <h2 id="titulo-guia" className="text-base font-bold">
            Comece por aqui
          </h2>
          <span aria-hidden="true" className="text-sm font-semibold text-t2 group-open:hidden">
            abrir
          </span>
          <span aria-hidden="true" className="hidden text-sm font-semibold text-t2 group-open:inline">
            recolher
          </span>
        </summary>
        <div className="flex flex-col gap-1 px-4 pb-3">
          <ol className="flex list-decimal flex-col pl-5 marker:font-bold marker:text-t2">
            {PASSOS_GUIA.map(({ texto, href }) => (
              <li key={texto} className="text-[15px] text-t1">
                {href ? (
                  <Link href={href} className={`flex min-h-11 items-center underline underline-offset-2 ${FOCO}`}>
                    {texto}
                  </Link>
                ) : (
                  <span className="flex min-h-11 items-center">{texto}</span>
                )}
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={gravarPulou}
            className={`min-h-11 self-start rounded-lg px-2 text-sm font-semibold text-t2 underline underline-offset-2 ${FOCO}`}
          >
            Pular
          </button>
        </div>
      </details>
    </section>
  );
}
