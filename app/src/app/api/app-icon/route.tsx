// A PNG of the Macro app icon in the accent colour you chose, used as the phone's home-screen icon
// (iOS reads it when you tap "Add to Home Screen"). Example: /api/app-icon?c=2f7bff
import { ImageResponse } from "next/og";
import { ICON_SVG } from "@/lib/iconSvg";

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("c") ?? "";
  const accent = /^[0-9a-fA-F]{6}$/.test(raw) ? `#${raw}` : "#c6f432";
  const svg = ICON_SVG.replace("__ACCENT__", accent);
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={180} height={180} alt="" />,
    { width: 180, height: 180, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
