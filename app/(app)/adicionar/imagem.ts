// Preparação da foto/print no cliente antes de POST /api/ingest. O servidor (lib/ai/midia.ts) recusa JPEG com
// EXIF e exige JPEG íntegro: redesenhar num canvas e exportar com toBlob tira o EXIF (GPS, aparelho) e encolhe
// o arquivo; limparJpeg tira o que o próprio canvas ainda grava (WebKit/iOS). A imagem original nunca sai do aparelho.
import { limparJpeg } from "./limpar-jpeg";

/** Lado maior da imagem enviada: lê nota e print com folga e cabe no teto da demo. */
export const LADO_MAX_PX = 1600;

/** Tentativas em ordem: primeiro baixa a qualidade, depois o tamanho. Acabou a lista e não coube: erro. */
export const PASSOS_COMPRESSAO: readonly { lado: number; qualidade: number }[] = [
  { lado: LADO_MAX_PX, qualidade: 0.8 },
  { lado: LADO_MAX_PX, qualidade: 0.65 },
  { lado: 1200, qualidade: 0.7 },
  { lado: 1200, qualidade: 0.55 },
  { lado: 900, qualidade: 0.6 },
  { lado: 900, qualidade: 0.5 },
];

/** Erro com mensagem pronta para a tela. */
export class ErroImagem extends Error {}

export const MSG_IMAGEM_ILEGIVEL = "Não conseguimos abrir essa imagem. Tente outra foto ou print, ou preencha na mão.";
export const MSG_IMAGEM_GRANDE = "Essa imagem ficou grande demais mesmo reduzida. Tente um print mais simples ou preencha na mão.";

/** Dimensões com o lado maior até `ladoMax`, mantendo a proporção. Nunca amplia; mínimo 1 px. */
export function dimensoesAlvo(largura: number, altura: number, ladoMax: number): { largura: number; altura: number } {
  if (!(largura > 0 && altura > 0 && ladoMax > 0) || ![largura, altura, ladoMax].every(Number.isFinite)) {
    throw new ErroImagem(MSG_IMAGEM_ILEGIVEL);
  }
  const escala = Math.min(1, ladoMax / Math.max(largura, altura));
  return { largura: Math.max(1, Math.round(largura * escala)), altura: Math.max(1, Math.round(altura * escala)) };
}

/** Codifica pelos PASSOS até caber em `maxBytes`. `codificar` devolve null quando o navegador falha. */
export async function comprimirAte(
  maxBytes: number,
  codificar: (lado: number, qualidade: number) => Promise<Blob | null>,
): Promise<Blob> {
  for (const { lado, qualidade } of PASSOS_COMPRESSAO) {
    const blob = await codificar(lado, qualidade);
    // toBlob cai em PNG quando não sabe gerar JPEG: o servidor recusaria, então conta como ilegível
    if (!blob || blob.type !== "image/jpeg" || blob.size === 0) throw new ErroImagem(MSG_IMAGEM_ILEGIVEL);
    if (blob.size <= maxBytes) return blob;
  }
  throw new ErroImagem(MSG_IMAGEM_GRANDE);
}

/** Foto/print escolhido → JPEG sem EXIF, lado maior até LADO_MAX_PX e até `maxBytes`. Só no navegador. */
export async function prepararImagem(arquivo: File, maxBytes: number): Promise<File> {
  if (!arquivo.type.startsWith("image/")) throw new ErroImagem(MSG_IMAGEM_ILEGIVEL); // ex.: PDF, aceito no input só para o Android não oferecer a Câmera
  let bitmap: ImageBitmap;
  try {
    // from-image: a foto de celular "em pé" chega em pé (a orientação está no EXIF que vamos descartar)
    bitmap = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  } catch {
    throw new ErroImagem(MSG_IMAGEM_ILEGIVEL); // HEIC no Chrome, arquivo corrompido etc.
  }
  try {
    const canvas = document.createElement("canvas");
    const blob = await comprimirAte(maxBytes, (lado, qualidade) => {
      const { largura, altura } = dimensoesAlvo(bitmap.width, bitmap.height, lado);
      canvas.width = largura;
      canvas.height = altura;
      const ctx = canvas.getContext("2d");
      if (!ctx) return Promise.resolve(null);
      ctx.fillStyle = "#fff"; // PNG transparente viraria fundo preto no JPEG
      ctx.fillRect(0, 0, largura, altura);
      ctx.drawImage(bitmap, 0, 0, largura, altura);
      return new Promise((resolver) => canvas.toBlob(resolver, "image/jpeg", qualidade));
    });
    // O canvas do WebKit/iOS grava APP1 Exif/ICC no JPEG exportado; o servidor recusaria. Só encolhe: o teto continua valendo.
    let limpo: Uint8Array<ArrayBuffer>;
    try {
      limpo = limparJpeg(new Uint8Array(await blob.arrayBuffer()));
    } catch {
      throw new ErroImagem(MSG_IMAGEM_ILEGIVEL);
    }
    return new File([limpo], "imagem.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
