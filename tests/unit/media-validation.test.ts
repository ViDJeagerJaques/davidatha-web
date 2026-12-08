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
});
