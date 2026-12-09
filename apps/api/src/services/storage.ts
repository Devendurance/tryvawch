import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../env.js";

export interface StoredDocument {
  sha256: string;
  storagePath: string;
  size: number;
  mimeType: string;
  filename: string;
}

export async function storeDocument(input: {
  workspaceId: string;
  filename: string;
  mimeType: string;
  data: Buffer;
}): Promise<StoredDocument> {
  const sha256 = createHash("sha256").update(input.data).digest("hex");
  const extension = path.extname(input.filename) || ".bin";
  const directory = path.join(env.UPLOAD_DIR, input.workspaceId);
  await mkdir(directory, { recursive: true });
  const storagePath = path.join(directory, `${sha256}${extension}`);
  await writeFile(storagePath, input.data);

  return {
    sha256,
    storagePath,
    size: input.data.length,
    mimeType: input.mimeType,
    filename: input.filename,
  };
}

export async function documentText(data: Buffer, mimeType: string): Promise<string> {
  if (mimeType === "application/pdf" || data.subarray(0, 4).toString() === "%PDF") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(data));
    const { text } = await extractText(pdf, { mergePages: true });
    await pdf.loadingTask.destroy();
    return text;
  }
  return data.toString("utf8");
}
