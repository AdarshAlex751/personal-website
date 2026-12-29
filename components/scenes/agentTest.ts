import { C } from "@/lib/pixel";
import { box, dither, ell, focalOrigin, glow, line, mk, px, sinN } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

const L = C.bpLine;

const check = (g: CanvasRenderingContext2D, x: number, y: number, col: string) => {
  [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]].forEach(([dx, dy]) => px(g, x + dx, y + dy, col));
};
const cross = (g: CanvasRenderingContext2D, x: number, y: number, col: string) => {
  for (let i = 0; i < 5; i++) {
    px(g, x + i, y + i, col);
    px(g, x + 4 - i, y + i, col);
  }
};

/** AI agent testing: a blueprint of a robot agent being run through a test gauntlet. */
export const paintAgentTest: Painter = (w, h, cw) => {
  const bg = mk(w, h);
  const g = bg.g;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const edge = Math.max(Math.abs(x / w - 0.6), Math.abs(y / h - 0.5)) * 1.6;
      let col: string = dither(C.bp0, C.night, Math.max(0, edge - 0.45), x, y);
      if (x % 8 === 0 || y % 8 === 0) col = C.bp1;
      if (x % 32 === 0 || y % 32 === 0) col = C.bp2;
      px(g, x, y, col);
    }
  // corner registration marks
  [[3, 3], [w - 8, 3], [3, h - 8], [w - 8, h - 8]].forEach(([x, y]) => {
    px(g, x, y + 2, L, 5, 1);
    px(g, x + 2, y, L, 1, 5);
  });
  // big faint gear circle behind the focal art
  const Lw = 120, Lh = 90;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  for (let a = 0; a < 360; a += 2) {
    const r = 44;
    px(g, ox + 60 + Math.cos((a * Math.PI) / 180) * r, oy + 45 + Math.sin((a * Math.PI) / 180) * r * 0.9, C.bp2);
  }

  const rows = [
    { at: 1.2, fail: false }, { at: 2.6, fail: false }, { at: 3.8, fail: true, retry: 7 },
    { at: 5.2, fail: false }, { at: 6.0, fail: false },
  ];

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      ctx.save();
      ctx.translate(ox, oy);
      const T = reduced ? 20 : t % 12;

      /* ---- the agent (left) ---- */
      const ax = 8, ay = 16;
      box(ctx, ax + 4, ay, 26, 18, L); // head
      px(ctx, ax + 16, ay - 5, L, 1, 5);
      const tip = sinN(t, 5) > 0.5 || reduced;
      px(ctx, ax + 15, ay - 7, tip ? C.cyan : L, 3, 3);
      const blink = !reduced && Math.sin(t * 1.7) > 0.96;
      px(ctx, ax + 9, ay + 6, blink ? L : C.cyan, 4, blink ? 1 : 4);
      px(ctx, ax + 21, ay + 6, blink ? L : C.cyan, 4, blink ? 1 : 4);
      px(ctx, ax + 11, ay + 13, L, 12, 1);
      box(ctx, ax, ay + 21, 34, 22, L); // torso
      box(ctx, ax + 11, ay + 26, 12, 12, L);
      px(ctx, ax + 16, ay + 30, sinN(t, 3) > 0.4 ? C.cyan : C.bp2, 2, 2);
      line(ctx, ax, ay + 25, ax - 6, ay + 40, L); // arms
      line(ctx, ax + 33, ay + 25, ax + 40, ay + 36, L);
      box(ctx, ax + 8, ay + 43, 6, 14, L); // legs
      box(ctx, ax + 20, ay + 43, 6, 14, L);
      // dimension line with arrows
      line(ctx, ax - 10, ay, ax - 10, ay + 57, L);
      px(ctx, ax - 12, ay + 1, L, 5, 1);
      px(ctx, ax - 12, ay + 56, L, 5, 1);
      for (let i = 0; i < 57; i += 8) px(ctx, ax - 12, ay + i, L, 5, 1);

      /* ---- test checklist (middle) ---- */
      const cx0 = 56, cy0 = 12;
      box(ctx, cx0, cy0, 36, 52, L);
      px(ctx, cx0, cy0 + 8, L, 36, 1);
      px(ctx, cx0 + 3, cy0 + 3, L, 12, 2);
      rows.forEach((r, i) => {
        const y = cy0 + 12 + i * 8;
        box(ctx, cx0 + 3, y, 7, 6, L);
        px(ctx, cx0 + 13, y + 2, C.bp2, 16 - (i % 3) * 3, 2);
        const failedAt = r.at;
        if (T > failedAt) {
          if (r.fail && T < (r.retry ?? 99)) cross(ctx, cx0 + 4, y + 0, C.lamp2);
          else check(ctx, cx0 + 4, y + 1, C.cyan);
          px(ctx, cx0 + 13, y + 2, r.fail && T < (r.retry ?? 99) ? C.lamp1 : C.cyan, 16 - (i % 3) * 3, 1);
        } else if (T > failedAt - 1) {
          px(ctx, cx0 + 4, y + 1, sinN(t, 14) > 0.5 ? L : C.bp1, 5, 4); // running
        }
      });
      // wires agent -> checklist with packets
      line(ctx, ax + 40, ay + 36, cx0, cy0 + 26, L);
      for (let k = 0; k < 3; k++) {
        const u = reduced ? 0.5 : ((t * 0.7 + k / 3) % 1);
        px(ctx, ax + 40 + (cx0 - ax - 40) * u, ay + 36 + (cy0 + 26 - ay - 36) * u - 1, C.cyan, 2, 2);
      }

      /* ---- reliability gauge (right) ---- */
      const gx = 106, gy = 36, gr = 11;
      for (let a = 180; a <= 360; a += 3) {
        const rad = (a * Math.PI) / 180;
        px(ctx, gx + Math.cos(rad) * gr, gy + Math.sin(rad) * gr, L);
        if (a % 30 === 0) px(ctx, gx + Math.cos(rad) * (gr - 3), gy + Math.sin(rad) * (gr - 3), L, 1, 1);
      }
      for (let a = 300; a <= 360; a += 4) {
        const rad = (a * Math.PI) / 180;
        px(ctx, gx + Math.cos(rad) * (gr - 2), gy + Math.sin(rad) * (gr - 2), C.cyan);
      }
      const rel = T < 7 ? 0.35 + 0.1 * Math.sin(t * 3) * (reduced ? 0 : 1) + T * 0.03 : 0.9;
      const ang = Math.PI + rel * Math.PI;
      line(ctx, gx, gy, gx + Math.cos(ang) * (gr - 3), gy + Math.sin(ang) * (gr - 3), T > 7 ? C.cyan : L);
      px(ctx, gx - 1, gy - 1, L, 3, 3);
      // progress bar
      box(ctx, gx - 12, gy + 8, 24, 6, L);
      px(ctx, gx - 10, gy + 10, T > 7 ? C.cyan : C.lamp3, Math.round(20 * Math.min(1, T / 8)), 2);
      // checklist stamp when all green
      if (T > 8) {
        ell(ctx, gx, gy + 34, 9, 9, C.bp0);
        for (let a = 0; a < 360; a += 6) {
          const rad = (a * Math.PI) / 180;
          px(ctx, gx + Math.cos(rad) * 10, gy + 34 + Math.sin(rad) * 10, C.cyan);
        }
        check(ctx, gx - 3, gy + 32, C.cyan);
        px(ctx, gx - 2, gy + 33, C.cyan, 5, 1);
      }

      // bottom rail with tick marks
      line(ctx, 0, 72, 119, 72, L);
      for (let x = 0; x < 120; x += 6) px(ctx, x, 72, L, 1, x % 24 === 0 ? 5 : 3);

      ctx.restore();
      // scanning sweep across the focal area
      if (!reduced) {
        const sx = ox + ((t * 22) % (Lw + 20)) - 10;
        glow(ctx, sx, oy + 45, 6, 50, 0.4, "#cfe0ff", "#6f8cff");
      }
    },
  };
};
