import { get } from "@vercel/blob";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = `images/${path.map(decodeURIComponent).join("/")}`;
  if (pathname.includes("..")) return new Response("Not found", { status: 404 });
  try {
    const res = await get(pathname, { access: process.env.BLOB_ACCESS === "public" ? "public" : "private" });
    if (!res) return new Response("Not found", { status: 404 });
    return new Response(res.stream, {
      headers: {
        "Content-Type": res.blob.contentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
