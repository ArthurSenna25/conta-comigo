"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { abrirSozinho, CHAVE_TOUR_VISTO, DICAS, ladoDoCartao, marcarAoAbrir, proximaDica, rotuloAvancar } from "./tour-regras";

/** Folga entre o elemento real e o anel do recorte. */
const FOLGA = 6;
const SOMBRA_RECORTE = "0 0 0 2px var(--acc), 0 0 0 9999px oklch(0.08 0.02 255 / 0.68), 0 0 40px 4px oklch(0.78 0.12 240 / 0.5)";
const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface Recorte {
  x: number;
  y: number;
  w: number;
  h: number;
  raio: number;
  alturaTela: number;
}

/** Sem storage utilizável (Safari privado), "visto" vale só até recarregar. */
let vistoNaSessao = false;

function lerVisto(): boolean {
  if (vistoNaSessao) return true;
  try {
    return window.localStorage.getItem(CHAVE_TOUR_VISTO) === "1";
  } catch {
    return false;
  }
}

function gravarVisto(): void {
  vistoNaSessao = true;
  try {
    window.localStorage.setItem(CHAVE_TOUR_VISTO, "1");
  } catch {
    // ver vistoNaSessao
  }
}

/**
 * Tour de 3 dicas do painel (03-COMPONENTES.md § Tour guiado). O recorte mede o elemento real no DOM e se move
 * por transform (06-MOVIMENTO.md); tamanho e raio mudam na hora. Ao fechar, o foco vai para o título do limite.
 */
export function TourPainel({ demo }: { demo: boolean }) {
  const [indice, setIndice] = useState<number | null>(null);

  useEffect(() => {
    const quadro = requestAnimationFrame(() => {
      if (!abrirSozinho(lerVisto())) return;
      if (marcarAoAbrir(demo)) gravarVisto();
      setIndice(0);
    });
    return () => cancelAnimationFrame(quadro);
  }, [demo]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIndice(0)}
        className={`min-h-11 self-center rounded-lg px-3 text-sm font-semibold text-t2 underline underline-offset-2 ${FOCO}`}
      >
        Rever as dicas
      </button>
      {indice !== null && (
        <Tour
          indice={indice}
          avancar={() => setIndice(proximaDica(indice))}
          fechar={() => {
            gravarVisto();
            setIndice(null);
          }}
        />
      )}
    </>
  );
}

function Tour({ indice, avancar, fechar }: { indice: number; avancar: () => void; fechar: () => void }) {
  const [recorte, setRecorte] = useState<Recorte | null>(null);
  const portal = useRef<HTMLDivElement>(null);
  const botaoAvancar = useRef<HTMLButtonElement>(null);
  const dica = DICAS[indice];
  const ultima = proximaDica(indice) === null;

  // Fundo inerte enquanto aberto; ao fechar (desmontar), libera e só então foca o título do limite.
  useEffect(() => {
    const fundo = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== portal.current && !el.inert,
    );
    fundo.forEach((el) => (el.inert = true));
    botaoAvancar.current?.focus();
    return () => {
      fundo.forEach((el) => (el.inert = false));
      document.getElementById("titulo-heroi")?.focus();
    };
  }, []);

  // Mede o alvo real e acompanha rolagem e giro de tela.
  useEffect(() => {
    if (!dica) return;
    const alvo = document.querySelector<HTMLElement>(dica.alvo);
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    alvo?.scrollIntoView({ block: "nearest", behavior: reduzir ? "auto" : "smooth" });
    let quadro = 0;
    const medir = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        if (!alvo) return setRecorte(null);
        const r = alvo.getBoundingClientRect();
        const raio = Number.parseFloat(getComputedStyle(alvo).borderTopLeftRadius) || 0;
        setRecorte({ x: r.left - FOLGA, y: r.top - FOLGA, w: r.width + 2 * FOLGA, h: r.height + 2 * FOLGA, raio: raio + FOLGA, alturaTela: window.innerHeight });
      });
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, [dica]);

  if (!dica) return null;

  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      fechar();
      return;
    }
    if (e.key !== "Tab") return;
    const botoes = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
    const primeiro = botoes[0];
    const ultimo = botoes[botoes.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo?.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro?.focus();
    }
  };

  const acima = recorte !== null && ladoDoCartao({ top: recorte.y, bottom: recorte.y + recorte.h }, recorte.alturaTela) === "acima";
  const posicaoCartao = acima && recorte ? { bottom: recorte.alturaTela - recorte.y + 12 } : { bottom: "calc(16px + env(safe-area-inset-bottom))" };

  return createPortal(
    <div
      ref={portal}
      className="fixed inset-0 z-[var(--z-tour)]"
      style={recorte ? undefined : { background: "oklch(0.08 0.02 255 / 0.68)" }}
    >
      {recorte && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 transition-transform duration-[350ms] ease-[var(--ease-cc)] motion-reduce:transition-none"
          style={{
            width: recorte.w,
            height: recorte.h,
            borderRadius: recorte.raio,
            transform: `translate(${recorte.x}px, ${recorte.y}px)`,
            boxShadow: SOMBRA_RECORTE,
          }}
        />
      )}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Dicas do painel"
        onKeyDown={aoTeclar}
        className="fixed inset-x-5 mx-auto flex max-w-[440px] flex-col gap-2.5 rounded-[22px] border border-line-strong bg-s3 p-[18px] shadow-[var(--shadow-tour)]"
        style={posicaoCartao}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-acc-ink">
            Dica {indice + 1} de {DICAS.length}
          </span>
          <span aria-hidden="true" className="flex gap-[5px]">
            {DICAS.map((d, i) => (
              <span key={d.alvo} className="h-1 w-[18px] rounded-sm" style={{ background: i <= indice ? "var(--acc)" : "var(--line-strong)" }} />
            ))}
          </span>
        </div>
        <div aria-live="polite" className="flex flex-col gap-2.5">
          <h2 className="num text-xl leading-[1.25] font-extrabold">{dica.titulo}</h2>
          <p className="text-[15px] leading-normal text-pretty text-t2">{dica.corpo}</p>
        </div>
        <div className="mt-1 grid grid-cols-[1fr_1.4fr] gap-2">
          <button type="button" onClick={fechar} className={`h-12 rounded-[14px] text-[15px] font-semibold text-t2 ${FOCO}`}>
            Pular dicas
          </button>
          <button
            ref={botaoAvancar}
            type="button"
            onClick={ultima ? fechar : avancar}
            className={`h-12 rounded-[14px] bg-acc text-[15px] font-bold text-on-acc ${FOCO}`}
          >
            {rotuloAvancar(indice)}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
