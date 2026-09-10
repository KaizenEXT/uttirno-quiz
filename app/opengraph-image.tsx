import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { SITE_URL } from "@/lib/site-config";

export const alt = "উত্তীর্ণ — চাকরির পরীক্ষার প্রস্তুতি যাচাইয়ের জাতীয় মক টেস্ট";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logoData = await readFile(join(process.cwd(), "assets/logo.png"));
  const logoSrc = `data:image/png;base64,${logoData.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #00453d 0%, #00816d 55%, #00baa3 100%)",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#fdfaf3",
            borderRadius: "32px",
            padding: "48px 72px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={480} height={254} alt="" />
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "48px",
            fontSize: 34,
            color: "#eefcfa",
            letterSpacing: "0.02em",
          }}
        >
          Nationwide Job-Exam Mock Test
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "20px",
            gap: "28px",
            fontSize: 26,
            color: "#c9f4ec",
          }}
        >
          <div style={{ display: "flex" }}>40 Questions</div>
          <div style={{ display: "flex" }}>•</div>
          <div style={{ display: "flex" }}>30 Minutes</div>
          <div style={{ display: "flex" }}>•</div>
          <div style={{ display: "flex" }}>{new URL(SITE_URL).host}</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
