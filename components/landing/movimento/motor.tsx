"use client";

import { useEffect } from "react";
import { flutuar, linhaDoCta, mostrarCtaFixo, parallax, prenderSigaOFio, revelar, sairDoPalco } from "./cenas";
import { ligarFioEstatico, ligarFioScrub } from "./fio-fundo";
import { agendarOcioso, ligarFio3d } from "./fio3d-ligar";
import { CONSULTA_FIO3D, podeMontarFio3d } from "./fio3d-limites";
import { holofote, ima, inclinar } from "./ponteiro";
import { aplicarClasse, useEstatico } from "./preferencias";
import { ligarLenis } from "./rolagem";
import { CONSULTA_REDUZIDO } from "./script-inicial";

const CLASSES_HTML = ["mv", "mv-pronto", "mv-abertura", "mv-abrindo", "mv-estatico"];
const ABERTURA_MS = 1400;
const NAV_VIDRO_Y = 40;
const CONSULTA_CELULAR = "(max-width: 767px)"; // mesmo corte do md:hidden do CTA fixo
const CONSULTA_MOVIMENTO = "(min-width: 1280px) and (min-height: 600px) and (pointer: fine)";

const CONDICOES = {
  reduzido: CONSULTA_REDUZIDO,
  md: "(min-width: 768px)",
  preso: "(min-width: 900px) and (min-height: 720px)",
  mouse: "(hover: hover) and (pointer: fine)",
  ...CONSULTA_FIO3D, // desktop (≥1280), alto (≥600) e fino (pointer: fine) do canvas WebGL
};

/**
 * Ilha que liga o movimento da landing sobre o HTML estático (ganchos data-movimento). Não renderiza nada.
 * Nav, barra de progresso e abertura (CSS) valem sempre; GSAP e Lenis só fora do modo estático
 * (modo leve ou reduced motion) e chegam por import() para não pesar no JS inicial.
 */
export function MotorMovimento() {
  const estatico = useEstatico();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("mv", "mv-pronto");
    aplicarClasse();
    const pararAbertura = html.classList.contains("mv-abertura") ? abrir(html) : () => {};
    const pararRolagem = acompanharRolagem();
    return () => {
      pararAbertura();
      pararRolagem();
      html.classList.remove(...CLASSES_HTML);
    };
  }, []);

  useEffect(() => {
    if (estatico) return ligarFioEstatico(); // 05 L160/L166: o Fio SVG segue o scroll, sem GSAP
    if (!window.matchMedia(CONSULTA_MOVIMENTO).matches) return;
    let desmontar: (() => void) | null = null;
    let ativo = true;
    const cancelar = agendarOcioso(() => {
      montar().then(
        (d) => (ativo ? (desmontar = d) : d()),
        (erro: unknown) => console.warn("[movimento] não montou; a landing segue estática.", erro),
      );
    });
    return () => {
      ativo = false;
      cancelar();
      desmontar?.();
    };
  }, [estatico]);

  return null;
}

/** Abertura curta: só decoração do herói volta do estado de `mv-abertura` por transição CSS. */
function abrir(html: HTMLElement): () => void {
  html.classList.add("mv-abrindo");
  const quadro = requestAnimationFrame(() => html.classList.remove("mv-abertura"));
  const fim = window.setTimeout(() => html.classList.remove("mv-abrindo"), ABERTURA_MS);
  return () => {
    cancelAnimationFrame(quadro);
    clearTimeout(fim);
    html.classList.remove("mv-abertura", "mv-abrindo");
  };
}

/** Nav transparente no topo que vira vidro ao rolar + barra de progresso de leitura + CTA fixo do celular. */
function acompanharRolagem(): () => void {
  const nav = document.querySelector<HTMLElement>('[data-movimento="nav"]');
  const barra = document.querySelector<HTMLElement>('[data-movimento="progresso"]');
  const ctaFixo = document.querySelector<HTMLElement>('[data-movimento="cta-fixo"]');
  const ctasHeroi = document.querySelector<HTMLElement>('[data-movimento~="hero-ctas"]');
  const ctaFinal = document.querySelector<HTMLElement>('[data-movimento="cta-final"]');
  const celular = window.matchMedia(CONSULTA_CELULAR);
  let quadro = 0;
  const atualizar = () => {
    quadro = 0;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav?.toggleAttribute("data-rolada", y > NAV_VIDRO_Y);
    barra?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`);
    // a partir de 768px o CTA fixo nem aparece (md:hidden): lá o "Comece agora" fica na nav
    if (ctaFixo && ctasHeroi && ctaFinal && celular.matches) {
      const visivel = mostrarCtaFixo({
        fimCtasHeroi: ctasHeroi.getBoundingClientRect().bottom,
        topoCtaFinal: ctaFinal.getBoundingClientRect().top,
        alturaTela: window.innerHeight,
      });
      ctaFixo.toggleAttribute("data-visivel", visivel);
    }
  };
  const agendar = () => {
    if (!quadro) quadro = requestAnimationFrame(atualizar);
  };
  atualizar();
  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", agendar);
  return () => {
    cancelAnimationFrame(quadro);
    window.removeEventListener("scroll", agendar);
    window.removeEventListener("resize", agendar);
    nav?.removeAttribute("data-rolada");
    ctaFixo?.removeAttribute("data-visivel");
    barra?.style.removeProperty("transform");
  };
}

async function montar(): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("lenis"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add(CONDICOES, (ctx) => {
    const c = ctx.conditions ?? {};
    if (c.reduzido) return; // sem scrub, parallax, tilt nem abertura: tudo estático e visível
    const paradas: (() => void)[] = [ligarFioScrub(gsap, ScrollTrigger)];
    if (podeMontarFio3d(c)) paradas.push(ligarFio3d()); // 05 L10; destroy() no revert (05 L13)
    if (c.desktop && c.mouse) paradas.push(ligarLenis(Lenis, gsap, ScrollTrigger));
    if (c.preso) paradas.push(prenderSigaOFio(ScrollTrigger));
    revelar(gsap, c.md ? 40 : 18);
    linhaDoCta(gsap);
    if (c.desktop) {
      parallax(gsap);
      paradas.push(flutuar(gsap));
    }
    paradas.push(sairDoPalco(ScrollTrigger));
    if (c.mouse) paradas.push(inclinar(gsap), holofote(), ima(gsap));
    return () => paradas.forEach((p) => p());
  });
  try {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  } catch (erro) {
    mm.revert(); // não deixa triggers órfãos: a landing volta ao estático
    throw erro;
  }
  void document.fonts.ready.then(() => ScrollTrigger.refresh());
  return () => mm.revert();
}
