import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX = 4 * 1024 * 1024; // Vercel functions accept ~4.5MB request bodies

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return Response.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Image is larger than 4MB." }, { status: 400 });

  const ext = (file.name.split(".").pop() || file.type.split("/")[1] || "img").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
  const blob = await put(`images/${base}.${ext}`, file, {
    access: process.env.BLOB_ACCESS === "public" ? "public" : "private",
    addRandomSuffix: true,
    contentType: file.type,
  });
  const path = blob.pathname.replace(/^images\//, "");
  return Response.json({ url: `/images/${path}` });
}
