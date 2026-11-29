import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { relogio, TelaGravando } from "./adicionar";

vi.mock("@/actions/auth", () => ({ entrarComoDemo: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const nada = () => {};

describe("TelaGravando", () => {
  it("cronômetro mostra o tempo decorrido, não o restante", () => {
    const html = renderToStaticMarkup(<TelaGravando decorrido={6_400} onCancelar={nada} onParar={nada} />);
    expect(html).toContain(">0:06<");
    expect(html).not.toContain("0:24");
    expect(relogio(0)).toBe("0:00");
    expect(relogio(30_000)).toBe("0:30");
  });

  it("estado fixo anunciado, onda de 25 barras, dica e os dois botões; sem Foto, Print e Escrever", () => {
    const html = renderToStaticMarkup(<TelaGravando decorrido={0} onCancelar={nada} onParar={nada} />);
    expect(html).toMatch(/role="status"[^>]*>.*Gravando/);
    expect(html.match(/cc-wave/g)).toHaveLength(25);
    expect(html).toContain("Fale o valor, o que foi e de quem.");
    expect(html).toContain("Ao parar ou aos 30 s, o áudio é enviado à IA. Nada é salvo antes de você confirmar.");
    expect(html).toContain('aria-label="Cancelar a gravação sem enviar"');
    expect(html).toContain('aria-label="Parar a gravação e enviar"');
    expect(html).toContain("Parar e enviar");
    expect(html).not.toMatch(/Foto|Print|Escrever/);
  });
});
