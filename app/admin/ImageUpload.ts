"use client";

const MAX = 4 * 1024 * 1024;

// Downscale large photos in the browser so they fit the 4MB upload limit.
async function shrink(file: File): Promise<File> {
  if (file.size <= MAX || file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  let scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  for (let q = 0.85; q >= 0.5; q -= 0.1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", q));
    if (blob && blob.size <= MAX) return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    scale *= 0.8;
  }
  throw new Error("Image is too large even after resizing.");
}

export async function uploadImage(file: File): Promise<string> {
  const f = await shrink(file);
  const body = new FormData();
  body.append("file", f);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
  return data.url as string;
}
