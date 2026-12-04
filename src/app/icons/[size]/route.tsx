import { ImageResponse } from "next/og";
import { BrandIcon } from "@/lib/brand-image";

const ALLOWED = new Set([192, 512]);

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size.replace(/\.png$/, ""));
  if (!ALLOWED.has(size)) return new Response("Not found", { status: 404 });
  return new ImageResponse(<BrandIcon size={size} />, {
    width: size,
    height: size,
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
