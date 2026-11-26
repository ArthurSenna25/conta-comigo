// Reescreve o JPEG que o canvas exportou só com o necessário para decodificar. O canvas do WebKit/iOS pode
// gravar APP1 (Exif), APP2 (ICC) etc., e o servidor (lib/ai/midia.ts) recusa JPEG com Exif. Função pura.

const EOI = 0xd9;
const SOS = 0xda;
const APP0 = 0xe0;
/** DQT, DHT, DRI e todos os SOFn (C0–CF menos DHT C4, JPG C8 e DAC CC). */
const TABELAS = new Set([0xdb, 0xc4, 0xdd, 0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const ehSof = (m: number) => TABELAS.has(m) && m >= 0xc0 && m <= 0xcf && m !== 0xc4;
/** APP1–APP15 e COM: metadados que o decodificador não usa. */
const ehDescartavel = (m: number) => (m > APP0 && m <= 0xef) || m === 0xfe;
const JFIF = [0x4a, 0x46, 0x49, 0x46, 0x00];

function falhar(motivo: string): never {
  throw new Error(`JPEG inválido: ${motivo}`);
}

/** Posição do FF que inicia o próximo marcador depois dos dados de varredura (pula FF00, RSTn e FFs de preenchimento). */
function fimDaVarredura(b: Uint8Array, p: number): number {
  for (; p < b.length; p++) {
    if (b[p] !== 0xff) continue;
    let q = p + 1;
    while (b[q] === 0xff) q++;
    if (q >= b.length) break;
    if (b[q] !== 0x00 && (b[q] < 0xd0 || b[q] > 0xd7)) return p;
    p = q;
  }
  return falhar("varredura sem fim");
}

/** SOI + segmentos necessários (APP0 JFIF, DQT, DHT, SOFn, DRI, SOS + dados) + EOI. Descarta o resto e o que vier após o EOI. */
export function limparJpeg(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) falhar("sem SOI");
  const partes: Uint8Array[] = [bytes.subarray(0, 2)];
  let p = 2;
  let temSof = false;
  let temSos = false;
  for (;;) {
    if (bytes[p] !== 0xff) falhar("marcador esperado");
    while (bytes[p] === 0xff) p++; // FFs de preenchimento
    const marcador = bytes[p++];
    if (marcador === EOI) break;
    if (marcador !== SOS && marcador !== APP0 && !TABELAS.has(marcador) && !ehDescartavel(marcador)) falhar("marcador inesperado");
    const tamanho = (bytes[p] << 8) | bytes[p + 1];
    if (!(tamanho >= 2) || p + tamanho > bytes.length) falhar("segmento truncado");
    const segmento = bytes.subarray(p, p + tamanho); // com os 2 bytes de tamanho
    p += tamanho;
    if (ehDescartavel(marcador)) continue;
    if (marcador === APP0 && !JFIF.every((c, i) => segmento[2 + i] === c)) continue;
    partes.push(Uint8Array.of(0xff, marcador), segmento);
    if (ehSof(marcador)) temSof = true;
    if (marcador !== SOS) continue;
    if (!temSof) falhar("SOS antes do SOF");
    temSos = true;
    const inicio = p;
    p = fimDaVarredura(bytes, p);
    partes.push(bytes.subarray(inicio, p));
  }
  if (!temSos) falhar("sem imagem");
  partes.push(Uint8Array.of(0xff, EOI));
  const saida = new Uint8Array(partes.reduce((n, parte) => n + parte.length, 0));
  partes.reduce((pos, parte) => (saida.set(parte, pos), pos + parte.length), 0);
  return saida;
}
