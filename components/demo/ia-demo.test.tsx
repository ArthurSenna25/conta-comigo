import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Adicionar, AvisoFalha } from "@/app/(app)/adicionar/adicionar";
import { Conversa, FalhaChat } from "@/app/(app)/chat/conversa";
import { ProvedorFluxo } from "@/app/(app)/fluxo-lancamento";
import { MENSAGEM_IA_SOMENTE_DEMO } from "@/lib/security/portao-api";
import { AVISO_IA_DEMO, AVISO_IA_DEMO_MIDIA, AvisoIaDemo } from "./ia-demo";

vi.mock("@/actions/auth", () => ({ entrarComoDemo: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const recusaDemo = { status: 403, mensagem: MENSAGEM_IA_SOMENTE_DEMO };
const nada = () => {};

describe("aviso de envio à IA da demo", () => {
  it("aparece só na demo", () => {
    expect(renderToStaticMarkup(<AvisoIaDemo demo id="a" />)).toContain(AVISO_IA_DEMO);
    expect(renderToStaticMarkup(<AvisoIaDemo demo={false} id="a" />)).toBe("");
  });

  it("/adicionar avisa que texto, imagens e áudios vão ao Google e pede para não enviar documento real", () => {
    expect(AVISO_IA_DEMO_MIDIA).toMatch(/texto, as imagens e os áudios.*Google \(plano gratuito\).*documento real/);
    const tela = (demo: boolean) => renderToStaticMarkup(<ProvedorFluxo><Adicionar demo={demo} /></ProvedorFluxo>);
    const html = tela(true);
    expect(html).toContain(AVISO_IA_DEMO_MIDIA);
    expect(html).toContain('aria-label="Tirar foto da nota ou do comprovante"');
    expect(html).toContain('capture="environment"');
    // Print: tipos explícitos e sem capture, senão Android/iOS abrem o seletor com Câmera (duplica a Foto)
    expect(html.match(/<input[^>]*>/g)?.filter((i) => i.includes('accept="image/jpeg,image/png,image/webp,application/pdf"'))).toHaveLength(1);
    expect(html).not.toMatch(/<input[^>]*image\/webp[^>]*capture/);
    expect(tela(false)).not.toContain(AVISO_IA_DEMO_MIDIA);
  });

  it("/adicionar: Áudio é um botão ativo (sem \"em breve\") com estado anunciado e rodapé preservado", () => {
    const html = renderToStaticMarkup(<ProvedorFluxo><Adicionar demo /></ProvedorFluxo>);
    expect(html).toMatch(/<button type="button" aria-label="Gravar áudio de até 30 segundos" aria-describedby="aviso-audio aviso-ia-demo"/);
    expect(html).not.toContain("em breve");
    expect(html).toContain("Grave até 30 s. Ao parar, o áudio vai para a IA do Google (plano gratuito).");
    expect(html).toContain('role="status"');
    expect(html).toContain("Enviar para a IA");
    expect(html).toContain("Preencher na mão");
  });

  it("falha sem áudio (microfone negado ou indisponível) oferece Escrever, não Tentar de novo", () => {
    const html = renderToStaticMarkup(<AvisoFalha falha={{ mensagem: "x", semAudio: true }} onTentar={nada} podeTentar />);
    expect(html).toContain("Escrever");
    expect(html).not.toContain("Tentar de novo");
  });

  it("o chat mostra o aviso perto do campo só na demo", () => {
    expect(renderToStaticMarkup(<Conversa demo />)).toContain(AVISO_IA_DEMO);
    expect(renderToStaticMarkup(<Conversa demo={false} />)).not.toContain(AVISO_IA_DEMO);
  });
});

describe("recusa \"IA só na demo\" (403 MENSAGEM_IA_SOMENTE_DEMO)", () => {
  it("/adicionar: mensagem do servidor, entrar na demo e preencher na mão", () => {
    const html = renderToStaticMarkup(<AvisoFalha falha={recusaDemo} onTentar={nada} podeTentar />);
    expect(html).toContain(MENSAGEM_IA_SOMENTE_DEMO);
    expect(html).toContain("Entrar na demonstração");
    expect(html).toContain('href="/conferir?modo=manual"');
    expect(html).not.toContain("Conferir consentimento");
  });

  it("/chat: mensagem do servidor e entrar na demo, sem o texto genérico", () => {
    const html = renderToStaticMarkup(<FalhaChat falha={recusaDemo} onTentar={nada} podeTentar />);
    expect(html).toContain(MENSAGEM_IA_SOMENTE_DEMO);
    expect(html).toContain("Entrar na demonstração");
    expect(html).not.toContain("Confira seu acesso à demo");
  });

  it("outro 403 continua apontando para o consentimento", () => {
    const falha = { status: 403, mensagem: "Você não tem permissão para esta ação." };
    expect(renderToStaticMarkup(<FalhaChat falha={falha} onTentar={nada} podeTentar />)).toContain("Conferir consentimento");
    expect(renderToStaticMarkup(<AvisoFalha falha={falha} onTentar={nada} podeTentar />)).toContain("Conferir consentimento");
  });
});
