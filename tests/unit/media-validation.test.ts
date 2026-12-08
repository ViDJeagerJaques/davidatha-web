import { deflateSync } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { validateMediaStructure } from "../../src/lib/server/media-validation";

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.byteLength, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])), 0);
  return Buffer.concat([len, typeBytes, data, crcBuf]);
}

function validPng(): Uint8Array {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = deflateSync(Buffer.from([0x00, 10, 20, 30, 255]));
  return new Uint8Array(Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]));
}

describe("TASK-020 structural media validation", () => {
  it("accepts valid PNG and rejects header-only or CRC-corrupted PNG", () => {
    const png = validPng();
    expect(validateMediaStructure(png, "image/png")).toBe(true);

    const headerOnly = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    expect(validateMediaStructure(headerOnly, "image/png")).toBe(false);

    const corrupted = new Uint8Array(png);
    corrupted[20] ^= 0xff;
    expect(validateMediaStructure(corrupted, "image/png")).toBe(false);
  });

  it("accepts valid JPEG/WebP/PDF structure and rejects truncated payloads", () => {
    const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x08, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0xff, 0xd9]);
    expect(validateMediaStructure(validJpeg, "image/jpeg")).toBe(true);
    expect(validateMediaStructure(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg")).toBe(false);

    const validWebp = new Uint8Array(24);
    validWebp.set(Buffer.from("RIFF"), 0);
    new DataView(validWebp.buffer).setUint32(4, 16, true);
    validWebp.set(Buffer.from("WEBPVP8 "), 8);
    expect(validateMediaStructure(validWebp, "image/webp")).toBe(true);
    expect(validateMediaStructure(validWebp.subarray(0, 16), "image/webp")).toBe(false);

    const validPdf = new Uint8Array(Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n"));
    expect(validateMediaStructure(validPdf, "application/pdf")).toBe(true);
    expect(validateMediaStructure(new Uint8Array(Buffer.from("%PDF-1.4\n")), "application/pdf")).toBe(false);
  });

  it("rejects oversized image dimensions and PNG decompression bombs (F-09)", () => {
    const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const bigIhdr = Buffer.alloc(13);
    bigIhdr.writeUInt32BE(9000, 0);
    bigIhdr.writeUInt32BE(9000, 4);
    bigIhdr[8] = 8;
    bigIhdr[9] = 6;
    const idat = deflateSync(Buffer.from([0x00, 1, 2, 3, 4]));
    const oversizedPng = new Uint8Array(
      Buffer.concat([sig, pngChunk("IHDR", bigIhdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]),
    );
    expect(validateMediaStructure(oversizedPng, "image/png")).toBe(false);

    const bombIhdr = Buffer.alloc(13);
    bombIhdr.writeUInt32BE(1, 0);
    bombIhdr.writeUInt32BE(1, 4);
    bombIhdr[8] = 8;
    bombIhdr[9] = 6;
    const hugePayload = Buffer.alloc(33 * 1024 * 1024);
    const bombIdat = deflateSync(hugePayload);
    const bombPng = new Uint8Array(
      Buffer.concat([sig, pngChunk("IHDR", bombIhdr), pngChunk("IDAT", bombIdat), pngChunk("IEND", Buffer.alloc(0))]),
    );
    expect(validateMediaStructure(bombPng, "image/png")).toBe(false);

    const oversizedVp8x = new Uint8Array(30);
    oversizedVp8x.set(Buffer.from("RIFF"), 0);
    new DataView(oversizedVp8x.buffer).setUint32(4, 22, true);
    oversizedVp8x.set(Buffer.from("WEBPVP8X"), 8);
    new DataView(oversizedVp8x.buffer).setUint32(16, 10, true);
    oversizedVp8x[24] = 0x10;
    oversizedVp8x[25] = 0x27; // width = 10001 > 8192
    expect(validateMediaStructure(oversizedVp8x, "image/webp")).toBe(false);
  });
});
