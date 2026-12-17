import { isAdmin } from "@/lib/auth";
import { saveLocal } from "@/lib/media";

// Used only while Cloudinary is not configured. The session cookie is SameSite=Lax, so other sites cannot post here.
export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  try {
    return Response.json({ secure_url: await saveLocal(file, form.get("kind") === "pdf" ? "pdf" : "image") });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
