import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/media";

const types: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };
const missing = () => new Response("Not found", { status: 404 });

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[a-f0-9]{24}\.(jpg|png|webp|pdf)$/.exec(name);
  if (!match) return missing();
  try {
    return new Response(new Uint8Array(await readFile(path.join(uploadDir(), name))), {
      headers: { "Content-Type": types[match[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return missing();
  }
}
