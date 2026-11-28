import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB (TBD-6, PRD-5)

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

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
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new UploadValidationError(
      415,
      "INVALID_FILE_TYPE",
      "Format gambar harus JPG, PNG, atau WebP"
    );
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new UploadValidationError(
      413,
      "FILE_TOO_LARGE",
      "Ukuran gambar maksimal 2 MB"
    );
  }

  const uploadDir =
    process.env.UPLOAD_DIR ?? path.join("public", "uploads", "products");
  const absDir = path.isAbsolute(uploadDir)
    ? uploadDir
    : path.join(process.cwd(), uploadDir);

  await mkdir(absDir, { recursive: true });

  const filename = `${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(absDir, filename), buffer);

  return `/uploads/products/${filename}`;
}
