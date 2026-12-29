import { C, hash2 } from "@/lib/pixel";
import { bench, box, dither, ell, engineer, focalOrigin, glow, line, mk, px, sinN, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

const EMOTIONS = ["happy", "sad", "angry", "confused", "surprised", "neutral"] as const;

/** 16x16 dark display: one of six faces that tracks left/right. */
function face(g: CanvasRenderingContext2D, x: number, y: number, emo: (typeof EMOTIONS)[number], off: number, blink: boolean) {
  px(g, x, y, "#0b0618", 18, 18);
  const fx = x + 9 + off;
  const e = emo === "angry" ? C.lamp1 : emo === "sad" ? C.cyan : C.lamp3;
  const eyeY = y + 6;
  const eye = (ex: number) => {
    if (blink) return px(g, ex - 1, eyeY + 1, e, 3, 1);
    if (emo === "surprised") { px(g, ex - 1, eyeY - 1, e, 3, 4); px(g, ex, eyeY, "#0b0618", 1, 1); }
    else px(g, ex - 1, eyeY, e, 3, 3);
  };
  eye(fx - 4); eye(fx + 4);
  const my = y + 12;
  if (emo === "happy") { px(g, fx - 3, my, e, 1, 1); px(g, fx + 3, my, e, 1, 1); px(g, fx - 2, my + 1, e, 5, 1); }
  if (emo === "sad") { px(g, fx - 2, my + 1, e, 5, 1); px(g, fx - 3, my + 2, e, 1, 1); px(g, fx + 3, my + 2, e, 1, 1); }
  if (emo === "angry") { line(g, fx - 7, eyeY - 2, fx - 2, eyeY, e); line(g, fx + 7, eyeY - 2, fx + 2, eyeY, e); px(g, fx - 3, my + 1, e, 7, 1); }
  if (emo === "confused") { px(g, fx - 7, eyeY - 3, e, 4, 1); px(g, fx - 3, my + 1, e, 2, 1); px(g, fx - 1, my, e, 2, 1); px(g, fx + 1, my + 1, e, 2, 1); }
  if (emo === "surprised") { px(g, fx - 1, my, e, 3, 3); px(g, fx, my + 1, "#0b0618", 1, 1); }
  if (emo === "neutral") px(g, fx - 3, my + 1, e, 7, 1);
}

/** Tuya AI: an IoT bench. PC sees a face -> WiFi -> a small T5AI board draws the matching avatar. */
export const paintTuya: Painter = (w, h, cw) => {
  const bg = mk(w, h);
  const g = bg.g;
  vgrad(g, w, 0, h, [C.night, C.dusk0, "#1a2a52", C.dusk1]);
  // back wall panels + window to night
  for (let x = 0; x < w; x += 24) px(g, x, 0, C.dusk0, 1, h);
  const floorY = Math.round(h * 0.86);
  for (let y = floorY; y < h; y++)
    for (let x = 0; x < w; x++) px(g, x, y, dither(C.wood1, C.wood0, (y - floorY) / (h - floorY), x, y));
  px(g, 0, floorY, C.wood3, w, 1);
  // ceiling-mounted robot arm, left (silhouette)
  const rx = Math.round(w * 0.12);
  px(g, rx - 6, 0, C.n3, 12, 5);
  line(g, rx, 5, rx + 10, 30, C.n3, 4);
  line(g, rx + 10, 30, rx - 2, 58, C.n3, 4);
  [[rx, 5], [rx + 10, 30], [rx - 2, 58]].forEach(([x, y]) => {
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (a * a + b * b <= 9) px(g, x + a, y + b, C.n4);
  });
  px(g, rx - 5, 58, C.n3, 3, 9); px(g, rx - 1, 58, C.n3, 3, 9);
  // pegboard
  const pb = Math.round(w * 0.3);
  px(g, pb, 12, C.wood1, 30, 20); box(g, pb, 12, 30, 20, C.wood3);
  for (let i = 0; i < 5; i++) px(g, pb + 3 + i * 5, 15, i % 2 ? C.cyan : C.lamp2, 1, 10);
  // bench
  const Lw = 120, Lh = 92;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  const benchY = oy + 66;
  bench(g, ox - 4, benchY, Lw + 8, floorY);

  const stars = Array.from({ length: 24 }, (_, i) => ({ x: Math.floor(hash2(i, 1) * w), y: Math.floor(hash2(i, 2) * h * 0.4), ph: hash2(i, 3) * 6 }));

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      for (const s of stars) if (reduced || Math.sin(t * 2 + s.ph) > -0.2) px(ctx, s.x, s.y, C.blush);

      ctx.save();
      ctx.translate(ox, oy);
      const slot = reduced ? 0 : Math.floor(t / 2.2);
      const emo = EMOTIONS[slot % EMOTIONS.length];
      const tr = reduced ? 0 : Math.round(Math.sin(t * 1.3) * 3);

      /* laptop (host PC) with face detection box */
      const lx = 20, ly = 36;
      px(ctx, lx, ly, "#303038", 40, 26);
      px(ctx, lx + 2, ly + 2, "#0b1226", 36, 22);
      ell(ctx, lx + 20 + tr, ly + 13, 6, 7, C.skin0);
      px(ctx, lx + 17 + tr, ly + 11, C.ink, 2, 2); px(ctx, lx + 22 + tr, ly + 11, C.ink, 2, 2);
      px(ctx, lx + 18 + tr, ly + 16, C.skin1, 4, 1);
      box(ctx, lx + 12 + tr, ly + 4, 16, 18, sinN(t, 6) > 0.3 || reduced ? C.leaf3 : C.leaf1); // tracking box
      px(ctx, lx + 3, ly + 20, C.lamp3, Math.round(6 + 4 * sinN(t, 2)), 2); // emotion meter
      px(ctx, lx - 3, ly + 26, "#50506a", 46, 3);
      px(ctx, lx + 14, ly + 29, "#303038", 12, 1);
      px(ctx, lx + 19, ly - 2, "#303038", 2, 2);
      px(ctx, lx + 19, ly - 2, sinN(t, 3) > 0.5 ? C.lamp1 : "#6a2018", 2, 2); // camera LED

      /* wifi arcs from laptop to board */
      const wx = 66, wy = 44;
      for (let i = 0; i < 3; i++) {
        const on = reduced ? true : Math.floor(t * 3) % 4 > i - 1 && Math.floor(t * 3) % 4 !== 3 || i === 0;
        const r = 4 + i * 4;
        for (let a = -50; a <= 50; a += 6) {
          const rad = (a * Math.PI) / 180;
          px(ctx, wx + Math.cos(rad) * r - 3, wy + Math.sin(rad) * r, on ? C.cyan : C.dusk1);
        }
      }
      px(ctx, wx - 4, wy, C.cyan, 2, 2);

      /* T5AI board with round-ish display */
      const bx = 82, by = 42;
      px(ctx, bx, by, "#1f6a4a", 30, 22);
      box(ctx, bx, by, 30, 22, "#0f3a28");
      px(ctx, bx + 2, by + 2, "#2f8a55", 1, 18);
      [[bx + 25, by + 3], [bx + 25, by + 18], [bx + 4, by + 18]].forEach(([x, y]) => px(ctx, x, y, "#c0c0d0", 2, 2));
      face(ctx, bx + 6, by + 2, emo, reduced ? 0 : tr * 0.4 | 0, !reduced && Math.sin(t * 2.7) > 0.93);
      px(ctx, bx + 27, by + 8, sinN(t, 5) > 0.5 ? C.lamp1 : "#6a2018", 2, 2);
      px(ctx, bx + 27, by + 12, sinN(t, 3.3, 2) > 0.5 ? C.leaf3 : "#2f5a40", 2, 2);
      // wire trace
      line(ctx, bx - 6, by + 18, bx, by + 18, C.lamp3);

      /* engineer watching */
      engineer(ctx, 2, 50 + (reduced ? 0 : Math.round(sinN(t, 2.5))), "cyan");
      // smart bulb + sensor on bench
      ell(ctx, 76, 62, 3, 3, sinN(t, 1.2) > 0.5 || reduced ? C.lamp3 : C.lamp0);
      px(ctx, 75, 65, C.n3, 3, 3);
      px(ctx, 62, 61, C.n2, 7, 5); px(ctx, 64, 62, sinN(t, 4) > 0.5 ? C.cyan : "#1a3a44", 3, 3);
      ctx.restore();

      glow(ctx, ox + 98, oy + 52, 24, 18, 0.28 + 0.1 * sinN(t, 2), "#9cf0ff", "#3a9ab0");
    },
  };
};
