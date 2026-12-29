import { C, mulberry32 } from "@/lib/pixel";
import { box, dither, ell, focalOrigin, glow, line, mk, px, sinN, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

const TEAL = "#2a8a9a";

/** KPMG: vaporwave grid + a retro window of research papers; passages light up and feed a cited answer. */
export const paintKpmg: Painter = (w, h, cw) => {
  const rnd = mulberry32(1337);
  const hy = Math.round(h * 0.58);
  const sunX = cw >= 1024 ? Math.round(w * 0.7) : Math.round(w * 0.5);
  const bg = mk(w, h);
  const g = bg.g;
  vgrad(g, w, 0, hy, [C.ink, C.dusk0, C.violet0, C.magenta0, C.rose]);
  // retro sun with scan-line cut-outs
  const sr = Math.round(Math.min(w, h) * 0.24);
  for (let y = -sr; y <= sr; y++)
    for (let x = -sr; x <= sr; x++) {
      if (x * x + y * y > sr * sr) continue;
      const yy = hy - sr - 4 + y + sr;
      if (yy > hy) continue;
      const u = (y + sr) / (sr * 2);
      if (u > 0.5 && Math.floor((u - 0.5) * 40) % 4 === 0) continue;
      px(g, sunX + x, yy, dither(C.lamp3, C.magenta1, u, x, y));
    }
  // distant wireframe mountains
  for (let x = 0; x < w; x++) {
    const m = Math.round(8 + 7 * Math.abs(Math.sin(x * 0.07)) + 5 * Math.abs(Math.sin(x * 0.19 + 2)));
    px(g, x, hy - m, C.cyan);
    if (x % 6 === 0) px(g, x, hy - m, C.cyan, 1, m);
  }
  // floor
  vgrad(g, w, hy, h, [C.dusk0, C.ink]);
  px(g, 0, hy, C.cyan, w, 1);
  const stars = Array.from({ length: Math.round(w / 3.5) }, () => ({
    x: Math.floor(rnd() * w), y: Math.floor(rnd() * hy * 0.7), ph: rnd() * 6,
  }));

  const Lw = 120, Lh = 92;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  const paperRows = 9;
  // which rows are "retrieved" at each time slot
  const picks = [[1, 4, 7], [0, 3, 8], [2, 5, 6]];

  const paper = (
    ctx: CanvasRenderingContext2D, x: number, y: number, pw: number, ph: number,
    hi: number[], t: number, reduced: boolean, tilt: number,
  ) => {
    px(ctx, x + 2, y + 2, "rgba(0,0,0,0.35)", pw, ph);
    px(ctx, x, y, "#f6f0ff", pw, ph);
    box(ctx, x, y, pw, ph, "#b9a8e0");
    px(ctx, x + 3, y + 3, C.dusk1, pw - 10, 2); // title
    px(ctx, x + 3, y + 6, C.violet1, Math.round(pw * 0.5), 1);
    for (let r = 0; r < paperRows; r++) {
      const yy = y + 10 + r * 4 + tilt;
      if (yy > y + ph - 3) break;
      const lit = hi.includes(r);
      const on = lit && (reduced || sinN(t, 3, r) > 0.25);
      if (on) px(ctx, x + 2, yy - 1, "rgba(111,216,232,0.55)", pw - 4, 3);
      px(ctx, x + 3, yy, on ? C.dusk1 : "#9a90c0", pw - 7 - ((r * 5) % 9), 1);
    }
  };

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      for (const s of stars) if (reduced || Math.sin(t * 2 + s.ph) > -0.3) px(ctx, s.x, s.y, C.white);
      // moving neon grid (horizontal lines approach, vertical lines fan out)
      for (let i = 0; i < 14; i++) {
        const u = ((i / 14 + (reduced ? 0 : t * 0.12)) % 1);
        const y = hy + Math.round(u * u * (h - hy));
        px(ctx, 0, y, C.magenta1, w, 1);
        if (u > 0.2) px(ctx, 0, y + 1, C.plum, w, 1);
      }
      for (let k = -14; k <= 14; k++) line(ctx, sunX + k * 3, hy, sunX + k * 22, h, C.magenta0);
      glow(ctx, sunX, hy, 60, 20, 0.35, "#ffc15a", "#ee6aa8");

      ctx.save();
      ctx.translate(ox, oy);
      const fl = reduced ? 0 : Math.round(Math.sin(t * 1.3) * 1.5);
      // retro window frame
      px(ctx, 2, 4 + fl, TEAL, Lw - 4, 82);
      px(ctx, 2, 4 + fl, "#3ab0c0", Lw - 4, 8);
      [0, 1, 2].forEach((i) => px(ctx, Lw - 14 + i * 4, 6 + fl, i === 0 ? C.lamp2 : C.white, 3, 3));
      px(ctx, 6, 6 + fl, C.white, 20, 2);
      px(ctx, 5, 14 + fl, C.ink, Lw - 10, 72 - 6);
      for (let y = 0; y < 66; y++) // desktop wallpaper dither
        for (let x = 0; x < Lw - 10; x++)
          if (((x + y) & 3) === 0) px(ctx, 5 + x, 14 + fl + y, "#10082a");

      const slot = reduced ? 0 : Math.floor(t / 2.6) % picks.length;
      const hi = picks[slot];
      // three papers, fanned and bobbing
      paper(ctx, 10, 22 + fl, 34, 52, hi, t, reduced, 0);
      paper(ctx, 28, 28 + fl + (reduced ? 0 : Math.round(Math.sin(t * 1.7))), 34, 52, picks[(slot + 1) % 3], t, reduced, 0);
      paper(ctx, 46, 20 + fl + (reduced ? 0 : Math.round(Math.sin(t * 1.9 + 1))), 34, 52, picks[(slot + 2) % 3], t, reduced, 0);

      // answer bubble with citation chips
      const bx = 86, by = 22 + fl;
      px(ctx, bx, by, "#f6f0ff", 28, 30);
      box(ctx, bx, by, 28, 30, C.cyan);
      px(ctx, bx - 2, by + 22, "#f6f0ff", 3, 3);
      for (let r = 0; r < 4; r++) px(ctx, bx + 3, by + 4 + r * 4, C.dusk1, 22 - (r % 2) * 7, 1);
      ["[1]", "[2]"].forEach((_, i) => {
        px(ctx, bx + 3 + i * 10, by + 22, C.rose, 8, 5);
        px(ctx, bx + 5 + i * 10, by + 23, C.white, 1, 3);
        px(ctx, bx + 7 + i * 10, by + 23, C.white, 2, 1);
      });
      // beams from lit passages to the bubble
      hi.forEach((r, i) => {
        const sy = 22 + fl + 10 + r * 4;
        const u = reduced ? 0.6 : (t * 0.8 + i * 0.33) % 1;
        const sx = 44;
        px(ctx, sx + (bx - sx) * u, sy + (by + 8 - sy) * u, C.cyan, 2, 2);
        px(ctx, sx + (bx - sx) * u - 1, sy + (by + 8 - sy) * u - 1, C.white, 1, 1);
      });
      // magnifying glass sweeping the papers
      const mx = 30 + (reduced ? 10 : Math.round(sinN(t, 0.9) * 34));
      const my = 38 + fl + (reduced ? 0 : Math.round(Math.sin(t * 1.4) * 5));
      for (let a = 0; a < 360; a += 8) {
        const rad = (a * Math.PI) / 180;
        px(ctx, mx + Math.cos(rad) * 8, my + Math.sin(rad) * 8, C.lamp3, 2, 2);
      }
      ell(ctx, mx, my, 6, 6, "rgba(255,255,255,0.16)");
      px(ctx, mx - 4, my - 4, C.white, 2, 1);
      line(ctx, mx + 6, my + 6, mx + 14, my + 14, C.lamp2, 3);
      ctx.restore();
    },
  };
};
