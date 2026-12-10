import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export function GET() {
  const pub = site.adsenseClient.replace(/^ca-/, "");
  const body = pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : "";
  return new Response(body, { headers: { "Content-Type": "text/plain" } });
}
