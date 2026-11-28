import crypto from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB (TBD-6, PRD-5)

const MIME_TO_EXT = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function uploadDirectory() {
  return path.resolve(process.env.UPLOAD_DIR || "public/uploads/products");
}

function hasImageSignature(buffer: Buffer, ext: string): boolean {
  switch (ext) {
    case "jpg": return buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case "png": return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "webp": return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
    default: return false;
  }
}

export class UploadValidationError extends Error {
  status: number;
  code: "INVALID_FILE_TYPE" | "FILE_TOO_LARGE";

  constructor(
    status: number,
    code: "INVALID_FILE_TYPE" | "FILE_TOO_LARGE",
    message: string
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * Memvalidasi file gambar (JPG/PNG/WebP, maks 2 MB) dan menyimpannya ke UPLOAD_DIR.
 * Mengembalikan path URL publik (`/uploads/products/<filename>`).
 */
export async function saveProductImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new UploadValidationError(
      413,
      "FILE_TOO_LARGE",
      "Ukuran gambar maksimal 2 MB"
    );
  }

  const ext = MIME_TO_EXT.get(file.type);
  const buffer = ext && Buffer.from(await file.arrayBuffer());
  if (!ext || !buffer || !hasImageSignature(buffer, ext)) {
    throw new UploadValidationError(415, "INVALID_FILE_TYPE", "Format gambar harus JPG, PNG, atau WebP");
  }

  const absDir = uploadDirectory();
  await mkdir(absDir, { recursive: true });

  const filename = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(absDir, filename), buffer, { flag: "wx" });

  return `/uploads/products/${filename}`;
}

export async function discardProductUpload(url: string) {
  const filename = path.basename(url);
  if (/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(filename)) {
    await rm(path.join(uploadDirectory(), filename), { force: true });
  }
}
