import { C, hash2, mulberry32 } from "@/lib/pixel";
import { dither, ell, glow, line, mk, px, sinN, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

/** MyRide: a synthwave hillside; a hatchback faces a city while a model path ribbon streams ahead of it. */
export const paintMyRide: Painter = (w, h, cw) => {
  const rnd = mulberry32(404);
  const wide = cw >= 1024;
  const hy = Math.round(h * 0.52); // horizon
  const vx = wide ? Math.round(w * 0.64) : Math.round(w * 0.5); // vanishing point
  const bg = mk(w, h);
  const g = bg.g;
  vgrad(g, w, 0, hy + 4, [C.night, C.violet0, C.plum, C.magenta0, C.magenta1, C.rose, C.blush]);
  const stars = Array.from({ length: Math.round(w / 3) }, () => ({
    x: Math.floor(rnd() * w), y: Math.floor(rnd() * hy * 0.6), ph: rnd() * 6, sp: 1 + rnd() * 2,
  }));
  // faint haze wisps
  for (let i = 0; i < 6; i++) {
    const y = Math.round(hy * (0.2 + 0.1 * i)), x = Math.floor(rnd() * w);
    px(g, x, y, C.violet1, 30 + Math.floor(rnd() * 30), 1);
  }
  // city skyline in two depths, across the horizon
  const wins: { x: number; y: number; ph: number; col: string }[] = [];
  [{ col: C.hill2, hmax: 26, step: 7 }, { col: C.hill0, hmax: 18, step: 6 }].forEach((L, li) => {
    let x = 0;
    while (x < w) {
      const bw = 4 + Math.floor(rnd() * 7);
      const bh = 6 + Math.floor(rnd() * L.hmax);
      const top = hy - bh + (li ? 3 : 0);
      px(g, x, top, L.col, bw, hy - top + 3);
      if (rnd() < 0.2) px(g, x + Math.floor(bw / 2), top - 5, L.col, 1, 5);
      for (let wy = top + 2; wy < hy; wy += 3)
        for (let wx = x + 1; wx < x + bw - 1; wx += 2)
          if (rnd() < 0.45) wins.push({ x: wx, y: wy, ph: rnd() * 6, col: rnd() < 0.7 ? C.lamp3 : rnd() < 0.5 ? C.cyan : C.rose });
      x += bw + (li ? 0 : 1);
    }
  });
  // ground + hillside
  vgrad(g, w, hy, h, [C.hill1, C.hill0, C.ink]);
  // road: perspective trapezoid to the vanishing point
  const roadW = (y: number) => 3 + ((y - hy) / (h - hy)) * (wide ? 70 : 62);
  for (let y = hy + 2; y < h; y++) {
    const half = roadW(y);
    const cx = vx + (wide ? -((y - hy) / (h - hy)) * 0 : 0);
    px(g, cx - half, y, C.road1, half * 2, 1);
    px(g, cx - half, y, C.plum, 1, 1);
    px(g, cx + half - 1, y, C.plum, 1, 1);
    if (hash2(y, 3) < 0.35) px(g, cx - half * 0.5, y, C.road2, half, 1);
  }
  // roadside lamps (tiny, receding)
  const lamps = [0.12, 0.3, 0.55, 0.85].map((u) => {
    const y = hy + u * (h - hy);
    return { x: vx - roadW(y) - 3 - u * 8, y, u };
  });

  const carW = 56;
  const carX = vx - Math.round(carW / 2);
  const carY = h - 36;

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      for (const s of stars) if (reduced || Math.sin(t * s.sp + s.ph) > -0.4) px(ctx, s.x, s.y, C.white);
      for (const wn of wins) if (reduced || Math.sin(t * 1.5 + wn.ph) > -0.7) px(ctx, wn.x, wn.y, wn.col);
      glow(ctx, vx, hy, Math.round(w * 0.5), 22, 0.45, "#ffc9a8", "#ee6aa8");

      // lane dashes streaming toward the car
      for (let k = 0; k < 9; k++) {
        const u = (((reduced ? 0 : -t * 0.45) + k / 9) % 1 + 1) % 1;
        const p = u * u;
        const y = hy + 3 + p * (h - hy - 4);
        const len = 1 + p * 8;
        px(ctx, vx - (0.5 + p * 1.2), y, "#c8b6f0", 1 + p * 2, len);
      }
      // model-path ribbon (the overlay the pipeline puts on the road)
      for (let y = hy + 4; y < carY; y += 1) {
        const p = (y - hy) / (h - hy);
        const sway = Math.sin(y * 0.09 + (reduced ? 0 : t * 1.4)) * 3 * p;
        const half = 0.8 + p * 9;
        const on = ((y + (reduced ? 0 : Math.floor(t * 18))) % 6) < 4;
        if (on) {
          px(ctx, vx + sway - half, y, C.leaf3, 1, 1);
          px(ctx, vx + sway + half, y, C.leaf3, 1, 1);
          if ((y & 1) === 0) px(ctx, vx + sway - half + 1, y, C.leaf1, Math.max(0, half * 2 - 2), 1);
        }
      }
      // roadside lamps
      lamps.forEach((l, i) => {
        px(ctx, l.x, l.y - 6 - l.u * 12, C.n3, 1, 6 + l.u * 12);
        px(ctx, l.x, l.y - 7 - l.u * 12, C.lamp3, 2, 2);
        if (i % 2 === 0) glow(ctx, l.x + 1, l.y - 6 - l.u * 12, 6, 6, 0.4, "#ffe8a0", "#ff9a3a");
      });
      // distant traffic on a far highway line
      for (let k = 0; k < 6; k++) {
        const x = (((reduced ? k * 20 : t * (8 + k) + k * 40) % (w + 20))) - 10;
        const y = hy + 2 + (k % 3);
        px(ctx, x, y, k % 2 ? C.lamp3 : C.lamp1, 2, 1);
      }

      /* the car, seen from behind */
      const cx = carX, cy = carY;
      const taillight = reduced ? 1 : 0.75 + 0.25 * sinN(t, 3);
      glow(ctx, cx + 28, cy + 14, 38, 14, 0.5 * taillight, "#ff90b0", "#cf3f9c");
      px(ctx, cx + 2, cy + 22, C.ink, 52, 3); // shadow
      // wheels
      px(ctx, cx + 4, cy + 18, C.ink, 10, 6); px(ctx, cx + 42, cy + 18, C.ink, 10, 6);
      // lower body
      px(ctx, cx, cy + 10, C.violet1, 56, 12);
      px(ctx, cx, cy + 10, C.magenta0, 56, 1);
      px(ctx, cx, cy + 20, C.violet0, 56, 2);
      // cabin
      for (let y = 0; y < 10; y++) {
        const inset = 4 + Math.floor((9 - y) * 0.6);
        px(ctx, cx + inset, cy + y, y < 2 ? C.plum : C.violet1, 56 - inset * 2, 1);
      }
      // rear glass reflecting the city
      for (let y = 2; y < 9; y++) {
        const inset = 7 + Math.floor((9 - y) * 0.6);
        for (let x = cx + inset; x < cx + 56 - inset; x++)
          px(ctx, x, cy + y, dither(C.dusk1, C.magenta0, (y - 2) / 8, x, y), 1, 1);
      }
      px(ctx, cx + 10, cy + 3, C.rose, 10, 1);
      // spoiler
      px(ctx, cx + 6, cy - 1, C.dusk1, 44, 2);
      px(ctx, cx + 6, cy - 1, C.magenta1, 44, 1);
      // taillights (light bars) + plate + bumper
      const tl = taillight > 0.9 ? "#fff0f4" : "#ffb0c8";
      px(ctx, cx + 2, cy + 12, C.lamp1, 18, 4);
      px(ctx, cx + 36, cy + 12, C.lamp1, 18, 4);
      px(ctx, cx + 3, cy + 13, tl, 16, 2);
      px(ctx, cx + 37, cy + 13, tl, 16, 2);
      px(ctx, cx + 20, cy + 14, C.dusk0, 16, 1);
      px(ctx, cx + 23, cy + 17, "#e8e0f8", 10, 4);
      px(ctx, cx + 24, cy + 18, C.n3, 8, 1);
      px(ctx, cx + 1, cy + 21, C.dusk0, 54, 1);
      // exhaust haze
      if (!reduced) {
        const f = Math.floor(t * 4) % 3;
        px(ctx, cx + 8, cy + 24 + f, C.violet1, 2, 1);
      }
    },
  };
};
