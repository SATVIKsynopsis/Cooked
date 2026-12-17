import { readFileSync, writeFileSync } from "node:fs";

const files = {
  anton: "fonts/anton.woff",
  inter: "fonts/inter-600.woff",
  mono: "fonts/jetbrains-mono-500.woff",
  grain: "grain.png",
  meat: "emoji/1f969.svg",
  bone: "emoji/1f356.svg",
  pan: "emoji/1f373.svg",
  skull: "emoji/1f480.svg",
  egg: "emoji/1f95a.svg",
};

const lines = Object.entries(files).map(
  ([name, path]) => `export const ${name} =\n  "${readFileSync(`assets/${path}`).toString("base64")}";`,
);
writeFileSync("src/og-assets.ts", `${lines.join("\n")}\n`);
