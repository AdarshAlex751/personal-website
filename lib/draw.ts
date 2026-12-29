/** Shared pixel-drawing helpers + sprites used by every scene. */
import { C, bayer, hexToRgb } from "./pixel";

export const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  return { c, g };
};

export const px = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  col: string,
  w = 1,
  h = 1,
) => {
  g.fillStyle = col;
  g.fillRect(Math.round(x), Math.round(y), w, h);
};

export const dither = (a: string, b: string, f: number, x: number, y: number) =>
  f > bayer(x, y) ? b : a;

/** Vertical gradient with ordered dithering between stops. */
export function vgrad(
  g: CanvasRenderingContext2D,
  w: number,
  y0: number,
  y1: number,
  cols: string[],
) {
  const n = cols.length - 1;
  for (let y = y0; y < y1; y++) {
    const u = (y - y0) / Math.max(1, y1 - y0 - 1);
    const f = Math.min(0.9999, u) * n;
    const i = Math.floor(f);
    for (let x = 0; x < w; x++) px(g, x, y, dither(cols[i], cols[i + 1], f - i, x, y));
  }
}

export function ell(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: string,
) {
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++)
      if ((x * x) / (rx * rx + 0.01) + (y * y) / (ry * ry + 0.01) <= 1)
        px(g, cx + x, cy + y, col);
}

export function line(
  g: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  col: string,
  thick = 1,
) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    px(g, x0, y0, col, thick, thick);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

export const box = (
  g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string,
) => {
  px(g, x, y, col, w, 1);
  px(g, x, y + h - 1, col, w, 1);
  px(g, x, y, col, 1, h);
  px(g, x + w - 1, y, col, 1, h);
};

let scratch: HTMLCanvasElement | null = null;
/** Dithered radial glow (quantised alpha, crisp pixels). */
export function glow(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, rx: number, ry: number, peak: number,
  inner: string, outer: string,
) {
  scratch ??= document.createElement("canvas");
  const W = Math.max(1, Math.round(rx * 2 + 1));
  const H = Math.max(1, Math.round(ry * 2 + 1));
  scratch.width = W;
  scratch.height = H;
  const sg = scratch.getContext("2d")!;
  const img = sg.createImageData(W, H);
  const d = img.data;
  const ci = hexToRgb(inner), co = hexToRgb(outer);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x - rx) / rx, dy = (y - ry) / ry;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r >= 1) continue;
      const q = Math.pow(1 - r, 2.2) * peak * 6;
      let lvl = Math.floor(q);
      if (q - lvl > bayer(x + Math.round(cx), y + Math.round(cy))) lvl++;
      if (lvl <= 0) continue;
      const col = lvl >= 4 ? ci : co;
      const i = (y * W + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
      d[i + 3] = Math.min(255, (lvl / 6) * 0.9 * 255);
    }
  sg.putImageData(img, 0, 0);
  ctx.drawImage(scratch, Math.round(cx - rx), Math.round(cy - ry));
}

/* ---------------- sprites ---------------- */

export type Pal = Record<string, string>;

/** The recurring original engineer (front view, 11x16). */
export const ENGINEER = [
  "...kkkkk...",
  "..khhhhhk..",
  ".khhhhhhhk.",
  ".khssssssk.",
  ".ksesssesk.",
  ".ksssSsssk.",
  "..ksssssk..",
  "..kjjjjjk..",
  ".kjjjjjjjk.",
  "ksjjjjjjjsk",
  "ksjjJjJjjsk",
  ".kjjjjjjjk.",
  "..kpppppk..",
  "..kppkppk..",
  "..kppkppk..",
  "..kbbkbbk..",
];

export function engineerPal(jacket: string, shade: string, hair = C.wood1): Pal {
  return {
    k: C.ink, h: hair, s: C.skin0, S: C.skin1, e: C.ink,
    j: jacket, J: shade, p: C.dusk1, b: C.wood0,
  };
}

export function sprite(
  g: CanvasRenderingContext2D, grid: string[], x: number, y: number, pal: Pal, flip = false,
) {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === "." || !pal[ch]) continue;
      px(g, x + (flip ? row.length - 1 - c : c), y + r, pal[ch]);
    }
  }
}

export const JACKETS: Record<string, [string, string]> = {
  orange: [C.lamp2, C.lamp1],
  cyan: [C.cyan, "#3a9ab0"],
  magenta: [C.magenta1, C.magenta0],
  green: [C.leaf2, C.leaf1],
  yellow: [C.lamp3, C.lamp2],
  blue: ["#5a7ae0", "#3a56d0"],
  violet: [C.plum, C.violet1],
};

export const engineer = (
  g: CanvasRenderingContext2D, x: number, y: number, jacket = "orange", flip = false,
) => sprite(g, ENGINEER, x, y, engineerPal(...JACKETS[jacket]), flip);

/** Where the focal artwork sits: right side on wide screens, bottom on phones. */
export function focalOrigin(w: number, h: number, cw: number, Lw: number, Lh: number) {
  if (cw >= 1024) {
    const ox = Math.max(Math.round(w * 0.42), Math.round(w * 0.7 - Lw / 2));
    return { ox: Math.min(ox, w - Lw - 4), oy: Math.round(h * 0.5 - Lh / 2) + 8 };
  }
  return { ox: Math.round((w - Lw) / 2), oy: h - Lh - 8 };
}

export const sinN = (t: number, sp: number, ph = 0) => 0.5 + 0.5 * Math.sin(t * sp + ph);

/** A workbench with a top, drawers and legs. */
export function bench(g: CanvasRenderingContext2D, x: number, y: number, w: number, floorY: number) {
  px(g, x, y, C.wood3, w, 1);
  px(g, x, y + 1, C.wood2, w, 4);
  px(g, x, y + 5, C.wood0, w, floorY - y - 5);
  const dw = Math.floor((w - 16) / 3);
  for (let i = 0; i < 3; i++) {
    const dx = x + 4 + i * (dw + 4);
    px(g, dx, y + 9, C.wood1, dw, 16);
    px(g, dx, y + 9, C.wood2, dw, 1);
    px(g, dx + Math.floor(dw / 2) - 3, y + 15, C.lamp2, 6, 2);
    px(g, dx, y + 29, C.wood1, dw, 12);
    px(g, dx, y + 29, C.wood2, dw, 1);
    px(g, dx + Math.floor(dw / 2) - 3, y + 34, C.lamp2, 6, 2);
  }
  px(g, x, floorY - 2, C.ink, w, 2);
}
