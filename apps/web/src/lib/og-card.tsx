import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const BRAND_700 = "#4D71A8";
const TEXT = "#111827";

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * The social preview card shared by opengraph-image.tsx and twitter-image.tsx
 * (Next.js needs both files, each with its own static config exports). It
 * draws the official logo file itself, never a redrawn mark (CLAUDE.md §1),
 * on the share background made for VittamHub (public/images/og: a light
 * blue wash with rising steps on the right, the left kept plain for the logo).
 */
export async function renderOgCard() {
  const [logoSvg, background] = await Promise.all([
    fetch(new URL("../../public/brand/vittamhub-logo.svg", import.meta.url)).then((response) => response.text()),
    fetch(new URL("../../public/images/og/social-share.jpg", import.meta.url)).then((response) => response.arrayBuffer()),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${btoa(logoSvg)}`;
  const backgroundSrc = `data:image/jpeg;base64,${toBase64(background)}`;
  const logoWidth = 500;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#FFFFFF" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>, not next/image */}
        <img src={backgroundSrc} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 640,
            height: "100%",
            paddingLeft: 80,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>, not next/image */}
          <img src={logoSrc} alt="VittamHub" width={logoWidth} height={Math.round((logoWidth * 172) / 836)} />
          <div style={{ display: "flex", fontSize: 34, color: TEXT, marginTop: 40, letterSpacing: -0.5 }}>
            Visibility for Tomorrow&apos;s Unicorns
          </div>
          <div style={{ display: "flex", fontSize: 24, lineHeight: 1.4, color: BRAND_700, marginTop: 16, maxWidth: 520 }}>
            Founders, investors, mentors, incubators and universities in one place
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
