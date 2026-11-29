import { describe, expect, it } from "vitest";
import { limparJpeg } from "./limpar-jpeg";

// JPEGs sintéticos: só a estrutura de segmentos importa para o parser.
const seg = (marcador: number, ...dados: number[]) => [0xff, marcador, (dados.length + 2) >> 8, (dados.length + 2) & 0xff, ...dados];
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

const SOI = [0xff, 0xd8];
const EOI = [0xff, 0xd9];
const JFIF = seg(0xe0, ...ascii("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0);
const DQT = seg(0xdb, 0, ...Array<number>(64).fill(1));
const SOF0 = seg(0xc0, 8, 0, 1, 0, 1, 1, 1, 0x11, 0);
const SOF2 = seg(0xc2, 8, 0, 1, 0, 1, 1, 1, 0x11, 0);
const DHT = seg(0xc4, 0, 1, ...Array<number>(15).fill(0), 0);
const DRI = seg(0xdd, 0, 4);
const SOS = seg(0xda, 1, 1, 0, 0, 63, 0);
// Dados de varredura com stuffing FF00 e marcador de reinício FFD0, que não terminam a varredura
const DADOS = [0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, 0xff, 0x00];

const EXIF = seg(0xe1, ...ascii("Exif\0\0MM"), 0, 42);
const ICC = seg(0xe2, ...ascii("ICC_PROFILE\0"), 1, 1, 0xde, 0xad);
const COM = seg(0xfe, ...ascii("feito no iPhone"));

const jpeg = (...partes: number[][]) => new Uint8Array(partes.flat());
const minimo = jpeg(SOI, DQT, SOF0, DHT, SOS, DADOS, EOI);
const limpar = (bytes: Uint8Array) => [...limparJpeg(bytes)];

describe("limparJpeg", () => {
  it("JPEG mínimo válido sai idêntico", () => {
    expect(limpar(minimo)).toEqual([...minimo]);
  });

  it.each([
    ["APP1 Exif", EXIF],
    ["APP2 ICC", ICC],
    ["COM", COM],
    ["APP1 + APP2 + COM", [...EXIF, ...ICC, ...COM]],
  ])("descarta %s", (_nome, extra) => {
    expect(limpar(jpeg(SOI, extra, DQT, SOF0, DHT, SOS, DADOS, EOI))).toEqual([...minimo]);
  });

  it("descarta APP15 e qualquer APPn entre APP1 e APP15, inclusive no meio dos segmentos", () => {
    const entrada = jpeg(SOI, DQT, seg(0xef, 1, 2), SOF0, seg(0xed, 3), DHT, SOS, DADOS, EOI);
    expect(limpar(entrada)).toEqual([...minimo]);
  });

  it("mantém APP0 JFIF e DRI", () => {
    const entrada = jpeg(SOI, JFIF, EXIF, DQT, DRI, SOF0, DHT, SOS, DADOS, EOI);
    expect(limpar(entrada)).toEqual([...jpeg(SOI, JFIF, DQT, DRI, SOF0, DHT, SOS, DADOS, EOI)]);
  });

  it("descarta APP0 que não é JFIF", () => {
    expect(limpar(jpeg(SOI, seg(0xe0, ...ascii("JFXX\0"), 0x10), DQT, SOF0, DHT, SOS, DADOS, EOI))).toEqual([...minimo]);
  });

  it("descarta bytes depois do EOI", () => {
    const entrada = jpeg(SOI, DQT, SOF0, DHT, SOS, DADOS, EOI, [0xde, 0xad, 0xff, 0xd9, ...ascii("Exif\0\0")]);
    expect(limpar(entrada)).toEqual([...minimo]);
  });

  it("progressivo (SOF2): mantém todas as varreduras e as tabelas entre elas", () => {
    const entrada = jpeg(SOI, EXIF, DQT, SOF2, DHT, SOS, DADOS, DHT, SOS, [0x77, 0xff, 0x00], COM, SOS, [0x01], EOI);
    expect(limpar(entrada)).toEqual([...jpeg(SOI, DQT, SOF2, DHT, SOS, DADOS, DHT, SOS, [0x77, 0xff, 0x00], SOS, [0x01], EOI)]);
  });

  it("bytes FF de preenchimento antes de marcadores somem; o resto não muda", () => {
    const entrada = jpeg(SOI, [0xff, 0xff], DQT, SOF0, DHT, SOS, DADOS, [0xff, 0xff, 0xff], EOI);
    expect(limpar(entrada)).toEqual([...minimo]);
  });

  it("sempre termina em EOI e começa em SOI + marcador", () => {
    const saida = limparJpeg(jpeg(SOI, EXIF, DQT, SOF0, DHT, SOS, DADOS, EOI));
    expect([...saida.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
    expect([...saida.subarray(-2)]).toEqual(EOI);
  });

  it.each([
    ["sem SOI", jpeg(DQT, SOF0, DHT, SOS, DADOS, EOI)],
    ["vazio", new Uint8Array(0)],
    ["segmento truncado", jpeg(SOI, DQT.slice(0, 10))],
    ["tamanho de segmento < 2", jpeg(SOI, [0xff, 0xdb, 0x00, 0x01], SOF0, DHT, SOS, DADOS, EOI)],
    ["sem EOI", jpeg(SOI, DQT, SOF0, DHT, SOS, DADOS)],
    ["varredura termina em FF solto", jpeg(SOI, DQT, SOF0, DHT, SOS, [0x12, 0xff])],
    ["sem SOS", jpeg(SOI, DQT, SOF0, DHT, EOI)],
    ["SOS antes do SOF", jpeg(SOI, DQT, DHT, SOS, DADOS, SOF0, EOI)],
    ["lixo onde devia haver marcador", jpeg(SOI, [0x00], DQT, SOF0, DHT, SOS, DADOS, EOI)],
    ["marcador desconhecido (DNL)", jpeg(SOI, DQT, SOF0, DHT, seg(0xdc, 0, 1), SOS, DADOS, EOI)],
    ["RST fora da varredura", jpeg(SOI, DQT, [0xff, 0xd0], SOF0, DHT, SOS, DADOS, EOI)],
  ])("%s: erro, nada é devolvido", (_nome, entrada) => {
    expect(() => limparJpeg(entrada)).toThrow();
  });
});
