import { ImageResponse } from "next/og";
import { colors } from "@/design/tokens/out/tokens";
import { seo } from "./content";

// Satori has no CSS variables: take the colors from the generated token module (same source as globals.css).
// Not read from app/globals.css on disk: the Worker bundle has no such file, so routes rendered at request time (Gallery) failed.
const token = (name: "bg" | "label" | "secondary") => colors.light[name];

export const alt = seo.siteName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 56,
          background: token("bg"),
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
        }}
      >
        <div style={{ fontSize: 72, fontWeight: "bold", color: token("label") }}>
          {seo.siteName}
        </div>
        <div style={{ fontSize: 36, color: token("secondary"), textAlign: "center" }}>
          {seo.ogImageSubtitle}
        </div>
      </div>
    ),
    { ...size }
  );
}
