import { ImageResponse } from "@vercel/og";
import { anton, bone, egg, grain, inter, meat, mono, pan, skull } from "./og-assets.js";
import { request } from "./http.js";
import { tierFor } from "./score.js";
import type { Result, TierKey } from "./types.js";

type Style = Record<string, string | number>;
type Node = { type: string; props: Record<string, unknown> };

const h = (type: string, style: Style, children?: unknown, props: Record<string, unknown> = {}): Node => ({
  type,
  props: { style: type === "div" ? { display: "flex", ...style } : style, children, ...props },
});

const svgUri = (svgBase64: string) => `data:image/svg+xml;base64,${svgBase64}`;
const img = (src: string, size: number, style: Style = {}) =>
  h("img", { width: size, height: size, ...style }, undefined, { src, width: size, height: size });

const EMOJI: Record<TierKey, string> = { raw: meat, medium: bone, well: pan, charcoal: skull };
const BG = "#0E0B0A";
const TEXT = "#F5EFE8";
const DIM = "#A39A92";
const MAX_AVATAR_BYTES = 1_000_000;
const AVATAR_TIMEOUT_MS = 2000;

async function loadAvatar(url: string): Promise<string | null> {
  try {
    const res = await request(url, {}, AVATAR_TIMEOUT_MS);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const [a, b] = buf;
    const type = a === 0x89 && b === 0x50 ? "png" : a === 0xff && b === 0xd8 ? "jpeg" : null;
    return type && buf.byteLength <= MAX_AVATAR_BYTES ? `data:image/${type};base64,${buf.toString("base64")}` : null;
  } catch {
    return null;
  }
}

const rgba = (hex: string, a: number) =>
  `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;

function frame(heat: string, host: string, glowAt: string, children: Node[]): Node {
  return h(
    "div",
    { position: "relative", width: 1200, height: 630, background: BG, color: TEXT, fontFamily: "Inter" },
    [
      h("div", {
        position: "absolute",
        top: 0,
        left: 0,
        width: 1200,
        height: 630,
        backgroundImage: `radial-gradient(circle at ${glowAt}, ${rgba(heat, 0.42)} 0%, ${rgba(heat, 0.16)} 32%, ${rgba(heat, 0)} 64%)`,
      }),
      h("div", {
        position: "absolute",
        top: 0,
        left: 0,
        width: 1200,
        height: 630,
        backgroundImage: `url(data:image/png;base64,${grain})`,
        backgroundSize: "600px 420px",
        backgroundRepeat: "repeat",
      }),
      ...children,
      h(
        "div",
        { position: "absolute", right: 56, bottom: 44, color: DIM, fontSize: 26, fontFamily: "JetBrains Mono" },
        host,
      ),
    ],
  );
}

async function render(node: Node): Promise<ArrayBuffer> {
  const res = new ImageResponse(node as never, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Inter", data: Buffer.from(inter, "base64"), weight: 600, style: "normal" },
      { name: "Anton", data: Buffer.from(anton, "base64"), weight: 400, style: "normal" },
      { name: "JetBrains Mono", data: Buffer.from(mono, "base64"), weight: 500, style: "normal" },
    ],
  });
  return res.arrayBuffer();
}

const plain = (s: string) => s.replace(/[^\x20-\x7E“”’…·]/gu, "").trim();

export async function ogImage(r: Result, host: string): Promise<{ png: ArrayBuffer; complete: boolean }> {
  const avatar = await loadAvatar(r.avatarUrl);
  return { png: await render(card(r, host, avatar)), complete: avatar != null };
}

function card(r: Result, host: string, avatar: string | null): Node {
  const tier = tierFor(r.cooked);
  const heat = r.fresh ? "#FF8A5B" : tier.heat;

  const who = h("div", { position: "absolute", left: 56, top: 44, alignItems: "center" }, [
    h(
      "div",
      {
        width: 92,
        height: 92,
        borderRadius: 46,
        border: `4px solid ${heat}`,
        background: "#171210",
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Anton",
        fontSize: 44,
      },
      avatar ? img(avatar, 84, { borderRadius: 42 }) : r.github[0]!.toUpperCase(),
    ),
    h(
      "div",
      { marginLeft: 22, fontFamily: "JetBrains Mono", fontSize: r.github.length > 24 ? 30 : 40 },
      `@${r.github}`,
    ),
  ]);

  if (r.fresh) {
    return frame(heat, host, "900px 330px", [
      who,
      h("div", { position: "absolute", left: 56, top: 200, width: 720, flexDirection: "column" }, [
        h("div", { fontFamily: "Anton", fontSize: 128, lineHeight: 1.1 }, "Fresh out the packet"),
        h("div", { marginTop: 20, fontSize: 34, color: DIM }, "come back after your first project."),
      ]),
      h("div", { position: "absolute", left: 790, top: 180 }, [img(svgUri(egg), 270)]),
    ]);
  }

  const roast = plain(r.roasts[0]?.text ?? tier.tagline);
  return frame(heat, host, "300px 350px", [
    who,
    h("div", { position: "absolute", left: 52, top: r.cooked === 100 ? 170 : 146, flexDirection: "column" }, [
      h(
        "div",
        {
          fontFamily: "Anton",
          fontSize: r.cooked === 100 ? 236 : 276,
          lineHeight: 1.12,
          letterSpacing: -5,
          color: heat,
        },
        `${r.cooked}%`,
      ),
      h("div", { marginTop: -22, marginLeft: 4, fontFamily: "Anton", fontSize: 112, lineHeight: 1.1 }, "cooked"),
    ]),
    h(
      "div",
      { position: "absolute", left: 672, top: 218, width: 472, flexDirection: "column", alignItems: "flex-start" },
      [
        h(
          "div",
          { alignItems: "center", padding: "12px 28px", borderRadius: 99, background: heat, color: BG, fontSize: 38 },
          [h("div", { marginRight: 14 }, tier.name), img(svgUri(EMOJI[tier.key]), 42)],
        ),
        h("div", { marginTop: 28, fontSize: roast.length > 70 ? 38 : 44, lineHeight: 1.28 }, roast),
      ],
    ),
  ]);
}

export const ogError = (line: string, host: string): Promise<ArrayBuffer> =>
  render(
    frame("#FF6A1A", host, "300px 330px", [
      h("div", { position: "absolute", left: 56, top: 190, width: 1000, flexDirection: "column" }, [
        h("div", { fontFamily: "Anton", fontSize: 150, lineHeight: 1.1 }, "How cooked?"),
        h("div", { marginTop: 18, fontSize: 38, color: DIM }, line),
      ]),
    ]),
  );
