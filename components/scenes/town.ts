import { C, hash2, mulberry32 } from "@/lib/pixel";
import { dither, ell, engineer, mk, px, sinN } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

function pine(g: CanvasRenderingContext2D, x: number, y: number, s = 1) {
  const hh = 16 * s;
  ell(g, x, y + 1, 5, 2, C.leaf0);
  for (let i = 0; i < hh; i++) {
    const half = Math.floor((i / hh) * 6 + 1);
    for (let k = -half; k <= half; k++)
      px(g, x + k, y - hh + i, k < -half + 2 ? C.leaf3 : k > half - 2 ? C.leaf1 : i % 4 < 2 ? C.leaf2 : C.leaf1);
    px(g, x - half, y - hh + i, C.leaf0);
    px(g, x + half, y - hh + i, C.leaf0);
  }
  px(g, x - 1, y - 2, C.wood2, 3, 3);
}

function house(g: CanvasRenderingContext2D, x: number, y: number, roof: string, roofHi: string) {
  px(g, x, y, "#e8e0d0", 38, 20);
  px(g, x, y + 18, "#a89c88", 38, 2);
  for (let i = 0; i < 12; i++) {
    px(g, x - 2 + i * 0, y - 14 + i, roof, 42, 1);
  }
  for (let r = 0; r < 14; r++) {
    px(g, x - 2, y - 14 + r, r % 3 === 0 ? roofHi : roof, 42, 1);
  }
  px(g, x - 2, y - 1, "#7a1810", 42, 1);
  px(g, x + 6, y + 6, "#4a78c0", 8, 8); px(g, x + 7, y + 7, "#9cc0f0", 3, 3);
  px(g, x + 22, y + 6, "#4a78c0", 8, 8); px(g, x + 23, y + 7, "#9cc0f0", 3, 3);
  px(g, x + 16, y + 6, C.wood2, 5, 14); px(g, x + 18, y + 12, C.lamp3, 1, 1);
}

/** FireRed-flavoured overworld: grass, pines, a pond, a path, houses, and a wandering engineer. */
export const paintTown: Painter = (w, h) => {
  const rnd = mulberry32(2112);
  const bg = mk(w, h);
  const g = bg.g;
  // grass with tufts
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) px(g, x, y, ((x >> 3) + (y >> 3)) & 1 ? "#5fbf8a" : "#5ab583");
  for (let i = 0; i < (w * h) / 55; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
    px(g, x, y, "#7fd6a2"); px(g, x + 1, y + 1, "#3f9a6a"); px(g, x - 1, y + 1, "#3f9a6a");
  }
  // rocky ridge on top
  for (let x = 0; x < w; x++) {
    const hgt = 10 + Math.round(3 * Math.sin(x * 0.11));
    for (let y = 0; y < hgt; y++) px(g, x, y, (x + y) % 6 < 3 ? "#b8805a" : "#9c6a48");
    px(g, x, hgt, "#6a4430");
  }
  // path
  const pathY = Math.round(h * 0.68);
  for (let x = 0; x < w; x++) {
    const y0 = pathY + Math.round(Math.sin(x * 0.04) * 6);
    for (let y = y0; y < y0 + 14; y++)
      px(g, x, y, dither("#e8d8a8", "#d8c690", 0.4, x, y));
    px(g, x, y0 - 1, "#a89868"); px(g, x, y0 + 14, "#a89868");
  }
  // pond
  const pxx = Math.round(w * 0.08), pyy = Math.round(h * 0.3);
  ell(g, pxx + 24, pyy + 12, 26, 12, "#2a5aa0");
  // houses
  house(g, Math.round(w * 0.3), Math.round(h * 0.24), C.roof0, C.roof1);
  house(g, Math.round(w * 0.58), Math.round(h * 0.2), "#7a3aa0", "#a05ac8");
  house(g, Math.round(w * 0.82), Math.round(h * 0.28), "#d89a2a", "#f0b84a");
  // fences + flowers
  for (let x = 4; x < w - 4; x += 5) {
    if (hash2(x, 1) < 0.6) {
      px(g, x, Math.round(h * 0.5), C.wood3, 2, 6);
      px(g, x, Math.round(h * 0.5) + 2, "#c0987a", 5, 1);
    }
  }
  for (let i = 0; i < w / 6; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(h * 0.42 + rnd() * h * 0.5);
    if (y > pathY - 2 && y < pathY + 16) continue;
    px(g, x, y, rnd() < 0.5 ? "#e8402c" : "#f8e848", 2, 2);
    px(g, x, y + 2, "#2f8a55", 1, 1);
  }
  // pines around the edges
  const trees: [number, number][] = [];
  for (let x = 6; x < w; x += 14 + Math.floor(rnd() * 10)) trees.push([x, h - 3 - Math.floor(rnd() * 5)]);
  for (let y = 24; y < h - 30; y += 22) { trees.push([5, y]); trees.push([w - 7, y + 6]); }
  trees.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => pine(g, x, y, 1));

  const npc = { y: pathY + 4 };

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      // pond shimmer
      for (let i = 0; i < 14; i++) {
        const x = pxx + 6 + ((i * 11) % 36), y = pyy + 6 + ((i * 7) % 14);
        if (reduced || sinN(t, 2, i * 1.3) > 0.5) px(ctx, x, y, C.water1, 4, 1);
      }
      // a wandering engineer on the path
      const x = reduced ? w * 0.5 : ((t * 9) % (w + 30)) - 15;
      const step = reduced ? 0 : Math.floor(t * 6) % 2;
      engineer(ctx, Math.round(x), npc.y + Math.round(Math.sin(x * 0.04) * 6) - 10 + step, "orange", false);
      // drifting cloud shadows
      for (let i = 0; i < 3; i++) {
        const cx = reduced ? i * 120 : ((t * 4 + i * 140) % (w + 80)) - 40;
        const cy = 40 + i * 70;
        ctx.globalAlpha = 0.16;
        ell(ctx, Math.round(cx), cy, 30, 9, "#0b2a1c");
        ctx.globalAlpha = 1;
      }
    },
  };
};
