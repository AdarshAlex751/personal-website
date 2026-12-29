import { C, hash2, mulberry32, pixelSize } from "@/lib/pixel";
import { dither, glow, mk, px, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

const peaks = (rnd: () => number, base: number, amp: number, f: number) => {
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  return (x: number) =>
    base -
    amp *
      Math.pow(
        0.5 + 0.5 * (0.6 * Math.sin(x * f + ph[0]) + 0.3 * Math.sin(x * f * 2.1 + ph[1]) + 0.1 * Math.sin(x * f * 4.7 + ph[2])),
        1.7,
      );
};

function pine(g: CanvasRenderingContext2D, x: number, yBase: number, hh: number, col: string) {
  for (let i = 0; i < hh; i++) {
    const tier = Math.max(0, Math.floor(1 + (i / hh) * hh * 0.24) - (i % 6 < 2 ? 1 : 0));
    px(g, x - tier, yBase - hh + i, col, tier * 2 + 1, 1);
  }
  px(g, x, yBase - hh - 2, col, 1, 3);
  px(g, x - 1, yBase - hh, col, 3, 1);
  px(g, x, yBase, col, 1, 3);
}

import { BOY_FEET_X, BOY_FEET_Y, BOY_SCALE } from "@/lib/boy";

export type HomeMode = "wide" | "compact" | "side";

/**
 * Shared by the scene (cliff) and the DOM overlay (the boy sprite). All css px unless noted.
 *  - wide:    laptops / tablets (unchanged layout: scrolls if the page is taller than the screen)
 *  - compact: portrait phones and short screens (everything fits one screen, no scrolling)
 *  - side:    landscape phones (menu on the right, boy on the cliff at the left)
 */
export function homeLayout(cw: number, monBcss: number, vh = 900) {
  const P = pixelSize(cw);
  const wArt = Math.ceil(cw / P);
  const monB = Math.round(monBcss / P);
  const side = vh < 520 && cw > vh;
  const compact = !side && (cw < 760 || vh < 620);
  const mode: HomeMode = side ? "side" : compact ? "compact" : "wide";
  const wide = mode === "wide";

  let cliffTop: number;
  let boyX: number;
  let scale = BOY_SCALE;
  if (wide) {
    cliffTop = monB + Math.ceil((BOY_FEET_Y * BOY_SCALE + 24) / P); // art px: the boy's feet; clear of the menu
    boyX = Math.round(wArt * 0.24);
  } else {
    const face = Math.round(Math.min(64, Math.max(26, vh * 0.07))); // css px of cliff face kept visible
    cliffTop = Math.floor((vh - face) / P);
    const room = side ? vh - face - 12 : vh - face - monBcss - 8; // css px for the boy
    scale = room >= BOY_FEET_Y * BOY_SCALE ? 2 : 1;
    boyX = Math.round(wArt * (side ? 0.2 : 0.3));
  }
  const cliffEdge = boyX + Math.ceil(((66 - BOY_FEET_X) * scale + 12) / P);
  return {
    P, wide, mode, wArt, monB, cliffTop, boyX, cliffEdge, scale,
    spriteLeft: boyX * P - BOY_FEET_X * scale, // css
    spriteTop: cliffTop * P - BOY_FEET_Y * scale, // css
  };
}

/**
 * Neon sunset vista. The monitor (the menu) is DOM; a boy stands on a cliff in
 * front of it looking out at the valley, rim-lit by the sun.
 * params[0] = css px of the monitor's bottom edge, params[1] = viewport height.
 */
export const paintHome: Painter = (w, h, cw, params) => {
  const P = pixelSize(cw);
  const rnd = mulberry32(16);
  const L = homeLayout(cw, params[0] || 520, params[1] || 900);
  const wide = L.wide;
  const monB = L.monB;
  const cliffTop = L.cliffTop;
  let hy: number;
  let sunR: number;
  let sunX: number;
  if (wide) {
    // laptop layout: unchanged
    hy = Math.round((monB + 9) * 0.82);
    sunR = Math.max(14, Math.min(34, Math.round(Math.min(w, hy) * 0.2)));
    sunX = Math.round(w * 0.8);
  } else if (L.mode === "compact") {
    // phones: drop the horizon just under the menu so the whole sun shows beneath it
    sunR = Math.max(12, Math.min(22, Math.round(w * 0.11)));
    hy = Math.min(monB + Math.round(sunR * 1.9) + 3, cliffTop - 24);
    sunX = w - sunR - 6;
  } else {
    // landscape phones: menu sits on the right, sun over the valley on the left
    sunR = Math.max(12, Math.min(22, Math.round(h * 0.13)));
    hy = Math.round(h * 0.52);
    sunX = Math.round(w * 0.4);
  }
  const sunY = hy - Math.round(sunR * 0.9);
  const boyX = L.boyX;
  const cliffEdge = L.cliffEdge;

  /* ---------------- sky + sun (static) ---------------- */
  const sky = mk(w, h);
  const sg = sky.g;
  vgrad(sg, w, 0, hy + 2, [C.night, C.dusk1, C.violet1, C.plum, C.magenta1, C.rose, C.lamp2, C.lamp3]);
  px(sg, 0, hy + 2, C.lamp3, w, h);
  for (let y = -sunR; y <= sunR; y++)
    for (let x = -sunR; x <= sunR; x++) {
      const d2 = x * x + y * y;
      if (d2 > sunR * sunR) continue;
      const u = (y + sunR) / (sunR * 2);
      let col: string = dither(C.lamp4, C.lamp3, u * 1.2, x, y);
      if (u > 0.45) col = dither(C.lamp3, C.rose, (u - 0.45) * 1.8, x, y);
      if (u > 0.5 && Math.floor((u - 0.5) * 26) % 3 === 0) col = C.rose;
      if (d2 > (sunR - 1) * (sunR - 1)) col = C.rose;
      px(sg, sunX + x, sunY + y, col);
    }
  for (let i = 0; i < 40; i++) {
    const y = Math.floor(rnd() * hy);
    const x = Math.floor(rnd() * w);
    const len = 8 + Math.floor(rnd() * 60);
    const r = rnd();
    px(sg, x, y, r < 0.5 ? C.magenta1 : r < 0.8 ? C.blush : r < 0.93 ? C.lamp3 : C.cyan, len, 1);
  }
  const stars = Array.from({ length: Math.round((w * hy) / 260) }, () => ({
    x: Math.floor(rnd() * w), y: Math.floor(rnd() * hy * 0.5), ph: rnd() * 6, sp: 1 + rnd() * 2.5,
  }));
  const streaks = Array.from({ length: 16 }, () => ({
    x: rnd() * w, y: Math.floor(rnd() * (hy - 4)), len: 10 + Math.floor(rnd() * 50),
    sp: (rnd() < 0.5 ? -1 : 1) * (1 + rnd() * 4),
    col: [C.white, C.blush, C.lamp3, C.cyan, C.rose][Math.floor(rnd() * 5)],
  }));
  const birds = [0, 1, 2].map((i) => ({
    x: rnd() * w, y: Math.round(hy * (0.35 + i * 0.12)), sp: 2 + rnd() * 2, ph: rnd() * 6,
  }));

  /* ---------------- front: mountains, valley, forest, cliff ---------------- */
  const fr = mk(w, h);
  const g = fr.g;
  const ak = wide ? 1 : 0.5; // lower mountains on phones so the sun shows
  const layers = [
    { fn: peaks(rnd, hy + 3, 34 * ak, 0.026), body: C.plum, deep: C.violet1, lit: C.blush },
    { fn: peaks(rnd, hy + 9, 40 * ak, 0.019), body: C.bp2, deep: C.bp1, lit: C.rose },
    { fn: peaks(rnd, hy + 18, 24 * ak, 0.037), body: C.bp1, deep: C.dusk1, lit: C.magenta1 },
  ];
  const floorY = hy + 30;
  layers.forEach((L) => {
    const ridge = Array.from({ length: w + 1 }, (_, x) => Math.round(L.fn(x)));
    for (let x = 0; x < w; x++) {
      for (let y = ridge[x]; y <= floorY; y++) {
        const dep = (y - ridge[x]) / Math.max(1, floorY - ridge[x]);
        px(g, x, y, dither(L.body, L.deep, Math.min(1, dep * 1.3), x, y));
      }
      if (ridge[x + 1] > ridge[x]) {
        px(g, x, ridge[x], L.lit);
        px(g, x, ridge[x] + 1, dither(L.body, L.lit, 0.5, x, ridge[x]));
      }
    }
  });
  vgrad(g, w, floorY, cliffTop + 14, [C.bp1, C.dusk1, C.dusk0, C.night]);
  [
    { y: floorY + 4, s: 5, col: C.dusk1, step: 6 },
    { y: floorY + 14, s: 8, col: C.dusk0, step: 8 },
    { y: floorY + 27, s: 12, col: C.night, step: 11 },
  ].forEach((row) => {
    for (let x = 2; x < w; x += row.step + Math.floor(rnd() * 5)) {
      pine(g, x, row.y + Math.floor(rnd() * 3), row.s + Math.floor(rnd() * 3), row.col);
    }
    px(g, 0, row.y + 2, row.col, w, h);
  });

  // lower ground in front of the valley (right of the cliff)
  const ground = Array.from({ length: w }, (_, x) =>
    Math.round(cliffTop + 16 + Math.sin(x * 0.14) * 1.5 - 14 * Math.exp(-Math.pow((x - w * 0.97) / (w * 0.12), 2))),
  );
  for (let x = cliffEdge; x < w; x++) {
    for (let y = ground[x]; y < h; y++) {
      const e = y - ground[x];
      px(g, x, y, e < 2 ? C.violet0 : e < 4 ? dither(C.ink, C.dusk0, 0.4, x, y) : hash2(x, y) < 0.05 ? C.dusk0 : C.ink);
    }
    if (x > cliffEdge && ground[x] < ground[x - 1]) px(g, x, ground[x], C.magenta0);
  }
  [[0.86, 24], [0.92, 34], [0.97, 42]].forEach(([fx, hh]) => {
    const x = Math.round(w * fx);
    if (wide || fx > 0.9) pine(g, x, ground[Math.min(w - 1, x)] + 3, hh, C.ink);
  });

  // the cliff: layered rock, lit on its sun-facing edge, grassy top
  const overhang = (y: number) =>
    cliffEdge + Math.round(Math.sin((y - cliffTop) * 0.35) * 1.2) - Math.min(4, Math.floor((y - cliffTop) / 8));
  for (let y = cliffTop; y < h; y++) {
    const edge = overhang(y);
    for (let x = 0; x <= edge; x++) {
      const strata = Math.floor((y - cliffTop) / 5) % 2 === 0;
      let col: string = strata ? C.dusk1 : C.dusk0;
      if (hash2(x, y) < 0.08) col = C.violet0;
      if (x >= edge - 2) col = hash2(x, y) < 0.5 ? C.wood3 : C.wood2; // warm lit face
      if (x === edge) col = (y - cliffTop) % 5 === 0 ? C.lamp1 : C.magenta1;
      px(g, x, y, col);
    }
  }
  // grass cap with tufts
  for (let x = 0; x <= cliffEdge + 1; x++) {
    const gh = 2 + Math.floor(hash2(x, 4) * 2);
    for (let k = 0; k < gh; k++) px(g, x, cliffTop - k, k === gh - 1 ? C.grass2 : C.grass1);
    if (hash2(x, 8) < 0.3) px(g, x, cliffTop - gh - 1, C.grass2);
  }
  px(g, cliffEdge - 1, cliffTop - 1, C.lamp3, 3, 1); // sun-lit lip
  [[0.02, 30], [0.07, 40]].forEach(([fx, hh]) => pine(g, Math.round(w * fx), cliffTop + 1, hh, C.ink));

  /* ---------------- dynamic bits ---------------- */
  const flowers = Array.from({ length: Math.max(6, Math.round(w / 14)) }, (_, i) => {
    const onTop = i % 2 === 0;
    return {
      x: onTop ? 3 + Math.floor(rnd() * Math.max(4, boyX - 10)) : Math.floor(rnd() * w * 0.5),
      y: onTop ? cliffTop - 1 : h - 3 - Math.floor(rnd() * 14),
      hh: 4 + Math.floor(rnd() * 5),
      col: rnd() < 0.55 ? C.lamp3 : C.plum,
      ph: rnd() * 6,
      tall: rnd() < 0.5,
    };
  });
  const flies = Array.from({ length: Math.round(w / 12) }, () => ({
    x: rnd() * w, y: floorY + rnd() * Math.max(4, cliffTop - floorY), ph: rnd() * 6, sp: 0.5 + rnd(),
  }));

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(sky.c, 0, 0);
      for (const s of stars) {
        const v = reduced ? 0.7 : Math.sin(t * s.sp + s.ph);
        if (v > -0.4) px(ctx, s.x, s.y, v > 0.5 ? C.white : C.blush);
      }
      for (const s of streaks) {
        const span = w + s.len;
        const x = reduced ? s.x : ((((s.x + t * s.sp * 3) % span) + span) % span) - s.len;
        ctx.globalAlpha = 0.55;
        px(ctx, x, s.y, s.col, s.len, 1);
        ctx.globalAlpha = 1;
      }
      // birds gliding across the horizon
      for (const b of birds) {
        const bx = reduced ? b.x : ((b.x + t * b.sp) % (w + 12)) - 6;
        const by = b.y + (reduced ? 0 : Math.round(Math.sin(t * 0.7 + b.ph) * 2));
        const up = reduced || Math.sin(t * 6 + b.ph) > 0;
        px(ctx, bx - 2, by + (up ? -1 : 0), C.ink, 2, 1);
        px(ctx, bx, by, C.ink, 1, 1);
        px(ctx, bx + 1, by + (up ? -1 : 0), C.ink, 2, 1);
      }
      const pulse = reduced ? 1 : 0.92 + 0.08 * Math.sin(t * 1.6);
      glow(ctx, sunX, sunY, Math.round(sunR * 2.4), Math.round(sunR * 2.1), 0.55 * pulse, "#ffb0d0", "#ff3c8c");

      ctx.drawImage(fr.c, 0, 0);

      for (const f of flies) {
        const v = reduced ? 1 : Math.sin(t * f.sp * 2 + f.ph);
        if (v > 0.55) px(ctx, f.x + (reduced ? 0 : Math.sin(t * 0.5 + f.ph) * 3), f.y, v > 0.85 ? C.lamp4 : C.lamp3);
      }

      // flowers swaying in the foreground
      for (const f of flowers) {
        const sway = reduced ? 0 : Math.round(Math.sin(t * 1.6 + f.ph) * 1.2);
        px(ctx, f.x + (sway > 0 ? 1 : 0), f.y - f.hh, C.grass2, 1, f.hh);
        if (f.tall) {
          px(ctx, f.x + sway, f.y - f.hh - 3, f.col, 1, 4);
          px(ctx, f.x + sway - 1, f.y - f.hh - 2, f.col, 3, 1);
        } else {
          px(ctx, f.x + sway - 1, f.y - f.hh - 1, f.col, 3, 3);
          px(ctx, f.x + sway, f.y - f.hh, C.lamp4, 1, 1);
        }
      }
    },
  };
};
