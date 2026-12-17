import { raw } from "hono/html";
import type { IconKey } from "../types.js";

const svg = (body: string, size = 20) =>
  raw(
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`,
  );

const FLAME_OUT = "M12.4 1.5c.7 4-1.6 5.7-3.4 8-.5-1-.7-1.9-.6-2.9C5.6 8.9 4 11.6 4 14.7 4 19.3 7.5 22.5 12 22.5s8-3.2 8-7.7c0-5.2-4.7-7.6-7.6-13.3Z";
const FLAME_IN = "M12.3 12c.2 2-2.8 3-2.8 5.6 0 1.6 1.1 2.7 2.6 2.7s2.6-1.1 2.6-2.7c0-2.2-1.7-3.2-2.4-5.6Z";

export const flame = (size = 22) =>
  raw(
    `<svg class="flame" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--heat)" d="${FLAME_OUT}"/><path fill="#0E0B0A" d="${FLAME_IN}"/></svg>`,
  );

export const roastIcon: Record<IconKey, ReturnType<typeof raw>> = {
  repo: svg('<path d="M5 19.5V5a2 2 0 0 1 2-2h12v18H6.5A1.5 1.5 0 0 1 5 19.5Zm0 0A1.5 1.5 0 0 1 6.5 18H19M9 7h6"/>'),
  graph: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  trophy: svg('<path d="M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 15v5M8 20h8"/>'),
  code: svg('<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>'),
};

export const icons = {
  github: raw(
    '<svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>',
  ),
  x: raw('<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.3l7.9-9.1L1 2h7l4.8 6.4L18.2 2Zm-1.2 18h1.9L7.1 3.9h-2L17 20Z"/></svg>'),
  link: svg('<path d="M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.5 1.5M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.5-1.5"/>', 18),
  download: svg('<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>', 18),
  arrow: svg('<path d="M4 12h16m0 0-6-6m6 6-6 6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 18),
};

export const pan = raw(`<svg class="pan" viewBox="0 0 200 150" width="200" height="150" aria-hidden="true">
<g class="pan-body"><path d="M28 78h108c0 18-12 26-26 26H54c-14 0-26-8-26-26Z" fill="#2A2220"/><path d="M134 80h52a5 5 0 0 1 0 10h-55Z" fill="#3A302C"/><rect x="24" y="74" width="116" height="7" rx="3.5" fill="#4A3E39"/></g>
<g class="pan-egg"><path d="M52 72c2-9 14-9 22-11 12-3 30-1 36 5 4 4 2 8-4 8H58c-4 0-7 0-6-2Z" fill="#F5EFE8"/><ellipse cx="82" cy="63" rx="12" ry="7" fill="var(--heat)"/></g>
<g fill="var(--heat)"><path class="fl fl1" d="M56 146c-9 0-13-6-12-12 1-7 8-10 8-18 8 5 16 12 16 20 0 6-5 10-12 10Z"/><path class="fl fl2" d="M84 148c-11 0-15-7-14-14 1-8 10-12 10-22 9 6 18 15 18 24 0 7-6 12-14 12Z"/><path class="fl fl3" d="M112 146c-9 0-13-6-12-12 1-7 8-10 8-18 8 5 16 12 16 20 0 6-5 10-12 10Z"/></g></svg>`);
