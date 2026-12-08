import "server-only";
import { inflateSync } from "node:zlib";
import { detectMagicMimeType, type AllowedMediaMimeType } from "./r2-storage.ts";

export const MAX_IMAGE_DIMENSION = 8192;
export const MAX_IMAGE_PIXELS = 33_554_432; // 32 MP
export const MAX_PNG_DECOMPRESSED_BYTES = 32 * 1024 * 1024; // 32 MB zip-bomb ceiling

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

function validatePngStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 33) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  let sawIhdr = false;
  let sawIend = false;
  const idatChunks: Uint8Array[] = [];

  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) return false;

    const expectedCrc = view.getUint32(dataEnd, false);
    const actualCrc = crc32(bytes.subarray(offset + 4, dataEnd));
    if (expectedCrc !== actualCrc) return false;

    const chunkData = bytes.subarray(dataStart, dataEnd);
    if (!sawIhdr) {
      if (type !== "IHDR" || length !== 13) return false;
      const width = view.getUint32(dataStart, false);
      const height = view.getUint32(dataStart + 4, false);
      if (
        width === 0 ||
        height === 0 ||
        width > MAX_IMAGE_DIMENSION ||
        height > MAX_IMAGE_DIMENSION ||
        width * height > MAX_IMAGE_PIXELS
      ) {
        return false;
      }
      sawIhdr = true;
    } else if (type === "IDAT") {
      idatChunks.push(chunkData);
    } else if (type === "IEND") {
      if (length !== 0) return false;
      sawIend = true;
      offset = dataEnd + 4;
      break;
    }

    offset = dataEnd + 4;
  }

  if (!sawIhdr || !sawIend || offset !== bytes.length || idatChunks.length === 0) return false;
  try {
    const totalIdat = idatChunks.reduce((sum, c) => sum + c.byteLength, 0);
    const combined = new Uint8Array(totalIdat);
    let pos = 0;
    for (const chunk of idatChunks) {
      combined.set(chunk, pos);
      pos += chunk.byteLength;
    }
    const inflated = inflateSync(combined, { maxOutputLength: MAX_PNG_DECOMPRESSED_BYTES });
    return inflated.byteLength > 0;
  } catch {
    return false;
  }
}

function validateJpegStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  if (bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) return false;

  let offset = 2;
  let sawSof = false;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return false;
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    if (offset >= bytes.length) break;
    const marker = bytes[offset];
    offset += 1;
    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) return false;
    const segmentLen = (bytes[offset] << 8) | bytes[offset + 1];
    if (segmentLen < 2 || offset + segmentLen > bytes.length) return false;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (segmentLen < 7) return false;
      const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
      const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
      if (
        height === 0 ||
        width === 0 ||
        width > MAX_IMAGE_DIMENSION ||
        height > MAX_IMAGE_DIMENSION ||
        width * height > MAX_IMAGE_PIXELS
      ) {
        return false;
      }
      sawSof = true;
    }
    offset += segmentLen;
  }
  return sawSof;
}

function validateWebpStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 24) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riffSize = view.getUint32(4, true);
  if (riffSize + 8 !== bytes.length) return false;
  const chunkFourCc = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
  if (chunkFourCc !== "VP8 " && chunkFourCc !== "VP8L" && chunkFourCc !== "VP8X") return false;
  const chunkSize = view.getUint32(16, true);
  if (20 + chunkSize > bytes.length) return false;
  if (chunkFourCc === "VP8X") {
    if (chunkSize < 10 || bytes.length < 30) return false;
    const widthMinusOne = bytes[24] | (bytes[25] << 8) | (bytes[26] << 16);
    const heightMinusOne = bytes[27] | (bytes[28] << 8) | (bytes[29] << 16);
    const width = widthMinusOne + 1;
    const height = heightMinusOne + 1;
    if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION || width * height > MAX_IMAGE_PIXELS) {
      return false;
    }
  }
  return true;
}

function validatePdfStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 32) return false;
  const head = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 16))).toString("ascii");
  if (!/^%PDF-[12]\.[0-9]/.test(head)) return false;
  const tailSlice = Buffer.from(bytes.subarray(Math.max(0, bytes.length - 1024))).toString("ascii");
  if (!tailSlice.includes("%%EOF")) return false;
  const fullText = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 65536))).toString("latin1");
  return /\bobj\b/.test(fullText) && /\bendobj\b/.test(fullText);
}

/**
 * Bounded structural container/chunk/header/trailer validation for allowlisted media types.
 * Enforces max image dimensions (8192x8192 / 32 MP) and PNG decompression ceiling (32 MB).
 * Does not claim full specification decoder coverage or malware scanning (F-09).
 */
export function validateMediaStructure(bytes: Uint8Array, expectedMime: AllowedMediaMimeType): boolean {
  if (detectMagicMimeType(bytes) !== expectedMime) return false;
  switch (expectedMime) {
    case "image/png":
      return validatePngStructure(bytes);
    case "image/jpeg":
      return validateJpegStructure(bytes);
    case "image/webp":
      return validateWebpStructure(bytes);
    case "application/pdf":
      return validatePdfStructure(bytes);
  }
}
