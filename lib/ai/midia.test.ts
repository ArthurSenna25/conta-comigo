import { afterEach, describe, expect, it, vi } from "vitest";
import { validarMidia } from "@/lib/ai/midia";
import { ErroIa } from "@/lib/ai/erro";

const DQT = [0xff, 0xdb, 0x00, 0x04, 0x00, 0x01];
const EXIF = [0xff, 0xe1, 0x00, 0x08, ...Buffer.from("Exif\0\0", "binary")];
const jpeg = (...meio: number[][]) => new Uint8Array([0xff, 0xd8, ...meio.flat(), 0xaa, 0xbb, 0xcc, 0xdd, 0xff, 0xd9]);
const imagem = (bytes: Uint8Array<ArrayBuffer>) => ({ kind: "imagem" as const, arquivo: new File([bytes], "segredo.jpg", { type: "image/jpeg" }) });

afterEach(() => vi.restoreAllMocks());

async function recusada(bytes: Uint8Array<ArrayBuffer>) {
  const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
  await expect(validarMidia(imagem(bytes))).rejects.toMatchObject({ motivo: "entrada" });
  expect(aviso).toHaveBeenCalledTimes(1);
  const linha = String(aviso.mock.calls[0][0]);
  return { linha, log: JSON.parse(linha) as Record<string, unknown> };
}

describe("validarMidia: diagnóstico seguro quando recusa", () => {
  it("JPEG limpo passa sem log", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(validarMidia(imagem(jpeg(DQT, DQT)))).resolves.toBeUndefined();
    expect(aviso).not.toHaveBeenCalled();
  });

  it("JPEG com APP1 Exif: recusa com ErroIa('entrada') e registra só metadados", async () => {
    const bytes = jpeg(EXIF, DQT, DQT);
    const { linha, log } = await recusada(bytes);
    expect(log).toEqual({
      evento: "midia_invalida", kind: "imagem", mime: "image/jpeg", bytes: bytes.length,
      temExif: true, verificacao: "exif",
    });
    expect(linha).not.toContain("segredo");
    // nenhum byte do arquivo, em hex ou texto, aparece no log
    expect(linha).not.toContain("ffd8");
    expect(linha).not.toContain("45786966");
    expect(Buffer.from(bytes).toString("hex").match(/.{4}/g)!.some((p) => linha.includes(p))).toBe(false);
  });

  it("recusa por fim de arquivo ausente, sem expor bytes", async () => {
    const { log, linha } = await recusada(jpeg([0xff, 0xe2, 0x00, 0x10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], DQT).slice(0, -1));
    expect(log).not.toHaveProperty("inicioHex");
    expect(log).not.toHaveProperty("fimHex");
    expect(linha).not.toContain("0102030405");
    expect(log.verificacao).toBe("fim");
    expect(log.temExif).toBe(false);
  });

  it("assinatura errada (PNG declarado como JPEG)", async () => {
    const { log } = await recusada(new Uint8Array(Buffer.from("89504e470d0a1a0a0000000d49484452", "hex")));
    expect(log.verificacao).toBe("assinatura");
  });

  it("a mensagem pública continua a de entrada", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(validarMidia(imagem(jpeg(EXIF, DQT)))).rejects.toThrow(new ErroIa("entrada").message);
  });
});
