import { C, hash2, mulberry32 } from "@/lib/pixel";
import { dither, ell, focalOrigin, glow, line, mk, px, sinN, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

/** Princeton Files: black-and-white noir city with a trench-coat investigator holding a case file. */
export const paintNoir: Painter = (w, h, cw) => {
  const rnd = mulberry32(1010);
  const bg = mk(w, h);
  const g = bg.g;
  vgrad(g, w, 0, h, [C.n0, C.n1, C.n2, C.n3]);

  // three layers of towers
  type Win = { x: number; y: number; ph: number; sp: number };
  const wins: Win[] = [];
  const layers = [
    { base: h * 0.82, hmin: 0.28, hmax: 0.55, col: C.n2, win: C.n4, wd: 0.25, gap: 3 },
    { base: h * 0.9, hmin: 0.35, hmax: 0.72, col: C.n1, win: C.n5, wd: 0.4, gap: 4 },
  ];
  layers.forEach((ly, li) => {
    let x = -4;
    while (x < w) {
      const bw = 14 + Math.floor(rnd() * 22);
      const bh = Math.round(h * (ly.hmin + rnd() * (ly.hmax - ly.hmin)));
      const top = Math.round(ly.base - bh);
      px(g, x, top, ly.col, bw, h - top);
      px(g, x, top, C.n3, bw, 1);
      px(g, x, top, C.n3, 1, h - top);
      if (rnd() < 0.5) px(g, x + Math.floor(bw / 2), top - 8, ly.col, 2, 8); // antenna
      for (let wy = top + 4; wy < ly.base - 3; wy += ly.gap + 1)
        for (let wx = x + 3; wx < x + bw - 3; wx += 4) {
          if (hash2(wx, wy + li * 9) < ly.wd) {
            const flick = hash2(wx + 5, wy) < 0.12;
            if (flick) wins.push({ x: wx, y: wy, ph: rnd() * 6, sp: 0.5 + rnd() * 2 });
            else px(g, wx, wy, ly.win, 2, 2);
          }
        }
      x += bw + (li ? 1 : 3);
    }
  });
  // street + rain-slick floor
  const gy = Math.round(h * 0.9);
  vgrad(g, w, gy, h, [C.n2, C.n0]);
  px(g, 0, gy, C.n4, w, 1);

  const rain = Array.from({ length: Math.round(w / 3) }, () => ({
    x: rnd() * w, y: rnd() * h, sp: 28 + rnd() * 30, len: 2 + Math.floor(rnd() * 4),
  }));
  const fog = Array.from({ length: 5 }, () => ({
    x: rnd() * w, y: h * (0.45 + rnd() * 0.4), wd: 40 + rnd() * 60, sp: 1.5 + rnd() * 2.5,
  }));

  const Lw = 70, Lh = 92;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  // invert-ish spotlight behind him
  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      for (const wn of wins) {
        const v = reduced ? 1 : Math.sin(t * wn.sp + wn.ph);
        if (v > -0.2) px(ctx, wn.x, wn.y, C.n5, 2, 2);
      }
      // drifting fog bands
      for (const f of fog) {
        const x = reduced ? f.x : (f.x + t * f.sp) % (w + f.wd) - f.wd;
        for (let i = 0; i < f.wd; i++)
          for (let j = 0; j < 4; j++)
            if (dither(C.n3, C.n4, 0.3, x + i, f.y + j) === C.n4 && (i + j) % 2 === 0)
              px(ctx, x + i, f.y + j, C.n3);
      }
      glow(ctx, ox + 36, oy + 40, 46, 56, 0.28, "#ffffff", "#9090a0");

      ctx.save();
      ctx.translate(ox, oy);
      const bob = reduced ? 0 : Math.round(Math.sin(t * 1.4));
      const cx = 35;
      // coat (long, wide, open lapels)
      for (let y = 30; y < 88; y++) {
        const u = (y - 30) / 58;
        const half = Math.round(13 + u * 8 + (y < 40 ? (y - 30) * 0.6 : 0));
        for (let x = -half; x <= half; x++) {
          const edge = Math.abs(x) >= half - 1;
          px(ctx, cx + x, y + bob, edge ? C.n4 : x < -4 ? C.n2 : x > 6 ? C.n3 : C.n1);
        }
      }
      // inner shirt + tie + lapels
      for (let y = 32; y < 60; y++) {
        const half = Math.max(1, 6 - Math.floor((y - 32) / 6));
        px(ctx, cx - half, y + bob, C.n5, half * 2, 1);
      }
      for (let y = 36; y < 56; y++) px(ctx, cx - 1, y + bob, C.n0, 2, 1);
      line(ctx, cx - 11, 31 + bob, cx - 3, 58 + bob, C.n5);
      line(ctx, cx + 11, 31 + bob, cx + 3, 58 + bob, C.n5);
      // belt
      px(ctx, cx - 18, 62 + bob, C.n0, 36, 3);
      px(ctx, cx - 2, 62 + bob, C.n5, 4, 3);
      // collar up
      px(ctx, cx - 14, 28 + bob, C.n3, 8, 5);
      px(ctx, cx + 6, 28 + bob, C.n3, 8, 5);
      // head: face in shadow
      ell(ctx, cx, 20 + bob, 9, 10, C.n1);
      px(ctx, cx - 7, 24 + bob, C.n0, 14, 6);
      // round white glasses
      const glint = !reduced && Math.sin(t * 2.3) > 0.8;
      [-4, 4].forEach((o) => {
        ell(ctx, cx + o, 19 + bob, 4, 3, C.n5);
        px(ctx, cx + o - 2, 18 + bob, C.n0, 2, 1);
        if (glint) px(ctx, cx + o - 3, 17 + bob, "#ffffff", 2, 1);
      });
      px(ctx, cx - 1, 19 + bob, C.n4, 2, 1);
      // fedora
      ell(ctx, cx, 11 + bob, 17, 3, C.n0);
      px(ctx, cx - 17, 11 + bob, C.n3, 34, 1);
      for (let y = 0; y < 10; y++) {
        const half = 9 - Math.floor(y * 0.15);
        px(ctx, cx - half, 2 + y + bob, C.n0, half * 2, 1);
      }
      px(ctx, cx - 9, 8 + bob, C.n4, 18, 2); // hat band
      px(ctx, cx - 8, 2 + bob, C.n2, 5, 1);
      // arm out holding the case file
      line(ctx, cx + 20, 38 + bob, cx + 33, 46 + bob, C.n3, 5);
      px(ctx, cx + 33, 44 + bob, C.n0, 5, 5);
      // manila case file, slightly glowing
      const fx = cx + 30, fy = 40 + bob + (reduced ? 0 : Math.round(Math.sin(t * 2) * 1));
      px(ctx, fx, fy, C.n5, 20, 15);
      px(ctx, fx, fy, "#ffffff", 8, 3);
      for (let r = 0; r < 4; r++) px(ctx, fx + 3, fy + 5 + r * 2, C.n4, 14 - (r % 2) * 4, 1);
      px(ctx, fx + 13, fy + 8, C.lamp1, 5, 5); // VERIFIED seal: the only colour
      px(ctx, fx + 14, fy + 9, C.lamp3, 3, 3);
      ctx.restore();

      // rain
      ctx.globalAlpha = 0.55;
      for (const r of rain) {
        const y = reduced ? r.y : (r.y + t * r.sp) % h;
        px(ctx, r.x - (y / 14) % 2, y, C.n5, 1, r.len);
      }
      ctx.globalAlpha = 1;
      // puddle flash on the street
      if (!reduced && sinN(t, 1.2) > 0.9) px(ctx, ox + 10, gy + 3, C.n5, 22, 1);
    },
  };
};
