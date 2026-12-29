"use client";

import { useEffect, useRef } from "react";
import {
  C,
  bayer,
  hash2,
  mulberry32,
  pixelSize,
  poleXArt,
} from "@/lib/pixel";
import { engineer, glow } from "@/lib/draw";

/**
 * Pixel-art dusk scene, drawn on a low-res canvas and scaled with crisp edges.
 * Layers (back to front): sky, stars, clouds, far/mid/near hills with tiny
 * lights, grass, wet road, utility pole + wires, lamp glow.
 */

type Rnd = () => number;
const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  return { c, g };
};
const px = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  col: string,
  w = 1,
  h = 1,
) => {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
};
const dither = (a: string, b: string, f: number, x: number, y: number) =>
  f > bayer(x, y) ? b : a;

function ridgeFn(rnd: Rnd, f0: number) {
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  return (x: number) =>
    0.5 +
    0.5 *
      (0.55 * Math.sin(x * f0 + ph[0]) +
        0.3 * Math.sin(x * f0 * 2.3 + ph[1]) +
        0.15 * Math.sin(x * f0 * 5.1 + ph[2]));
}

const TONES = [
  // high / dark clouds -> low / lit clouds
  { shadow: C.dusk1, mid: C.violet0, lit: C.violet1, rim: C.magenta0 },
  { shadow: C.violet0, mid: C.violet1, lit: C.plum, rim: C.magenta1 },
  { shadow: C.violet1, mid: C.plum, lit: C.magenta0, rim: C.rose },
  { shadow: C.plum, mid: C.magenta0, lit: C.magenta1, rim: C.blush },
];

function makeCloud(wc: number, hc: number, rnd: Rnd, toneIdx: number) {
  const { c, g } = mk(wc, hc);
  const tone = TONES[toneIdx];
  const n = Math.max(3, Math.floor(wc / 9));
  const bumps = Array.from({ length: n }, (_, i) => ({
    cx: ((i + 0.5) / n) * wc + (rnd() - 0.5) * 5,
    r: hc * (0.32 + rnd() * 0.3),
  }));
  const base = hc * 0.66;
  const inMask = (x: number, y: number) => {
    const b = base + Math.sin(x * 0.35) * 0.8;
    if (y > b) return false;
    if (y > b - hc * 0.2 && x > wc * 0.06 && x < wc * 0.94) return true;
    for (const k of bumps) {
      const dx = (x - k.cx) / (k.r * 1.7);
      const dy = (y - (b - k.r * 0.55)) / k.r;
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  };
  for (let x = 0; x < wc; x++) {
    let top = -1;
    let bot = -1;
    for (let y = 0; y < hc; y++)
      if (inMask(x, y)) {
        if (top < 0) top = y;
        bot = y;
      }
    if (top < 0) continue;
    for (let y = top; y <= bot; y++) {
      if (!inMask(x, y)) continue;
      const dBot = bot - y;
      const dTop = y - top;
      let col: string;
      if (dBot === 0) col = tone.rim;
      else if (dBot <= 2) col = dither(tone.lit, tone.rim, 0.3, x, y);
      else if (dBot <= 4) col = dither(tone.mid, tone.lit, 0.55, x, y);
      else if (dTop <= 1) col = tone.shadow;
      else col = dither(tone.mid, tone.shadow, Math.max(0, 0.7 - dTop * 0.12), x, y);
      px(g, x, y, col);
    }
  }
  return c;
}

function makeScene(w: number, h: number, cw: number) {
  const rnd = mulberry32(20241);
  const yH = Math.round(h * 0.6); // horizon
  const yG = Math.round(h * 0.69); // grass top
  const yR = Math.round(h * 0.78); // road top
  const P = pixelSize(cw);
  const poleX = poleXArt(cw);
  const poleTop = Math.round(46 / P);
  const baseY = yR - 1;
  const headX0 = poleX + 5;
  const lampX = headX0 + 4;
  const lampY = poleTop + 5;

  /* ---------------- sky ---------------- */
  const sky = mk(w, h);
  const skyCols = [
    C.night, C.dusk0, C.dusk1, C.violet0, C.violet1, C.plum,
    C.magenta0, C.magenta1, C.rose, C.blush, C.peach,
  ];
  for (let y = 0; y < h; y++) {
    const u = Math.min(1, y / (yH + 6));
    const f = Math.pow(u, 1.05) * (skyCols.length - 1);
    const i = Math.min(skyCols.length - 2, Math.floor(f));
    const fr = f - i;
    for (let x = 0; x < w; x++)
      px(sky.g, x, y, dither(skyCols[i], skyCols[i + 1], fr, x, y));
  }

  /* ---------------- stars (dynamic) ---------------- */
  const stars = Array.from(
    { length: Math.max(20, Math.floor((w * yH) / 420)) },
    () => ({
      x: Math.floor(rnd() * w),
      y: Math.floor(rnd() * yH * 0.62),
      ph: rnd() * 6.28,
      sp: 0.8 + rnd() * 2.2,
      big: rnd() < 0.14,
    }),
  );

  /* ---------------- clouds (dynamic drift) ---------------- */
  const clouds = Array.from({ length: Math.max(5, Math.round(w / 34)) }, (_, i) => {
    const yf = 0.08 + (i / 9) * 0.5 + rnd() * 0.08;
    const toneIdx = Math.min(3, Math.floor((yf / 0.6) * 4));
    const wc = 36 + Math.floor(rnd() * 56);
    const hc = 8 + Math.floor(rnd() * 8);
    return {
      sprite: makeCloud(wc, hc, rnd, toneIdx),
      wc,
      y: Math.round(yf * yH),
      x0: rnd() * (w + wc),
      speed: 0.7 + rnd() * 1.5 + toneIdx * 0.2,
    };
  });

  /* ---------------- front (hills, grass, road, pole) ---------------- */
  const fr = mk(w, h);
  const g = fr.g;

  const layers = [
    { base: yH - 5, amp: 12, f: 0.045, body: C.hill2, rim: C.plum, haze: C.magenta0, deep: C.hill1 },
    { base: yH + 6, amp: 16, f: 0.032, body: C.hill1, rim: C.violet1, haze: C.violet0, deep: C.hill0 },
    { base: yG - 8, amp: 9, f: 0.05, body: C.hill0, rim: C.violet0, haze: C.hill1, deep: C.ink },
  ].map((L) => {
    const fn = ridgeFn(rnd, L.f);
    const ridge = Array.from({ length: w }, (_, x) => Math.round(L.base - L.amp * fn(x)));
    return { ...L, ridge };
  });

  layers.forEach((L, li) => {
    for (let x = 0; x < w; x++) {
      const top = L.ridge[x];
      const bottom = yG + 4;
      for (let y = top; y <= bottom; y++) {
        let col: string;
        if (y === top) col = L.rim;
        else if (y < top + 4) col = dither(L.body, L.haze, 0.8 - (y - top) * 0.2, x, y);
        else {
          const depth = (y - top) / Math.max(1, bottom - top);
          col = dither(L.body, L.deep, Math.min(1, depth * 1.1), x, y);
        }
        px(g, x, y, col);
      }
    }
    // pines on the closer ridges
    if (li >= 1) {
      let x = 2 + Math.floor(rnd() * 8);
      while (x < w - 2) {
        const hh = li === 2 ? 6 + Math.floor(rnd() * 5) : 3 + Math.floor(rnd() * 3);
        const yb = L.ridge[x] + 1;
        const col = li === 2 ? C.ink : C.hill0;
        for (let i = 0; i < hh; i++) {
          const half = Math.floor(i / 2);
          px(g, x - half, yb - hh + i, col, half * 2 + 1, 1);
        }
        px(g, x, yb, col);
        x += 4 + Math.floor(rnd() * (li === 2 ? 14 : 9));
      }
    }
  });

  // tiny lights on the far + mid hills (dynamic twinkle)
  const hillLights: { x: number; y: number; ph: number; sp: number; col: string }[] = [];
  [0, 1].forEach((li) => {
    const L = layers[li];
    const next = layers[li + 1];
    const count = Math.floor(w / (li === 0 ? 6 : 8));
    for (let i = 0; i < count; i++) {
      const x = Math.floor(rnd() * w);
      const y = L.ridge[x] + 3 + Math.floor(rnd() * 9);
      if (y >= next.ridge[x] - 1) continue;
      const r = rnd();
      hillLights.push({
        x, y,
        ph: rnd() * 6.28,
        sp: 1 + rnd() * 3,
        col: r < 0.55 ? C.lamp3 : r < 0.8 ? C.peach : r < 0.93 ? C.rose : C.cyan,
      });
    }
  });

  // grass
  for (let y = yG; y < yR; y++) {
    const t = (y - yG) / (yR - yG);
    for (let x = 0; x < w; x++) {
      const col =
        dither(C.grass0, C.grass1, Math.min(1, t * 1.3), x, y);
      px(g, x, y, col);
    }
  }
  for (let x = 0; x < w; x++) {
    // ragged top edge blends hill into grass
    const j = Math.floor(hash2(x, 7) * 3);
    for (let k = 0; k < j; k++) px(g, x, yG - 1 + k, k === 0 ? C.hill0 : C.grass0);
  }
  const blades = Math.floor((w * (yR - yG)) / 46);
  for (let i = 0; i < blades; i++) {
    const x = Math.floor(rnd() * w);
    const y = yG + 1 + Math.floor(rnd() * (yR - yG - 3));
    const t = (y - yG) / (yR - yG);
    px(g, x, y, t > 0.5 ? C.grass2 : C.grass1);
    px(g, x, y + 1, C.grass0);
    if (rnd() < 0.3) px(g, x + 1, y, C.grass1);
  }
  const flowers = Math.floor(w / 18);
  for (let i = 0; i < flowers; i++) {
    const x = Math.floor(rnd() * w);
    const y = yG + 4 + Math.floor(rnd() * (yR - yG - 7));
    px(g, x, y, rnd() < 0.5 ? C.rose : C.blush);
    px(g, x, y + 1, C.grass3);
  }
  // verge + curb
  px(g, 0, yR - 2, C.grass0, w, 1);
  px(g, 0, yR - 1, C.violet1, w, 1);
  px(g, 0, yR, C.ink, w, 1);

  // wet road
  for (let y = yR + 1; y < h; y++) {
    const t = (y - yR) / Math.max(1, h - yR);
    const stops = [C.road3, C.road2, C.road1, C.road0];
    const f = Math.min(0.999, t * 1.15) * (stops.length - 1);
    const i = Math.floor(f);
    for (let x = 0; x < w; x++) px(g, x, y, dither(stops[i], stops[i + 1], f - i, x, y));
  }
  const streaks = Math.floor((w * (h - yR)) / 90);
  for (let i = 0; i < streaks; i++) {
    const x = Math.floor(rnd() * w);
    const t = Math.pow(rnd(), 1.6);
    const y = yR + 2 + Math.floor(t * (h - yR - 3));
    const len = 5 + Math.floor(rnd() * 26);
    const col = rnd() < 0.5 ? C.magenta0 : rnd() < 0.5 ? C.plum : C.rose;
    g.globalAlpha = 0.18 + (1 - t) * 0.35;
    px(g, x, y, col, len, 1);
    g.globalAlpha = 1;
  }
  // puddles mirror the sky
  for (let i = 0; i < Math.max(2, Math.floor(w / 130)); i++) {
    const cx = Math.floor(rnd() * w);
    const cy = yR + 6 + Math.floor(rnd() * Math.max(1, h - yR - 12));
    const rx = 8 + Math.floor(rnd() * 14);
    const ry = 2 + Math.floor(rnd() * 2);
    for (let yy = -ry; yy <= ry; yy++)
      for (let xx = -rx; xx <= rx; xx++) {
        if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) > 1) continue;
        const f = (yy + ry) / (ry * 2);
        px(g, cx + xx, cy + yy, dither(C.rose, C.magenta0, f, cx + xx, cy + yy));
      }
    px(g, cx - rx + 2, cy - ry, C.blush, Math.floor(rx * 0.8), 1);
  }
  // lane dashes
  const ly = yR + Math.round((h - yR) * 0.55);
  for (let x = 4; x < w; x += 20) {
    px(g, x, ly, "#9a86c8", 10, 1);
    px(g, x, ly + 1, "#6a5aa0", 10, 1);
    g.globalAlpha = 0.5;
    px(g, x + 1, ly + 3, C.plum, 8, 1);
    g.globalAlpha = 1;
  }

  // wires
  const wire = (x0: number, x1: number, y0: number, sag: number, bx0: number, bx1: number) => {
    const dir = x1 > x0 ? 1 : -1;
    for (let x = x0; x !== x1; x += dir) {
      const u = (x - bx0) / (bx1 - bx0);
      px(g, x, Math.round(y0 + sag * 4 * u * (1 - u)), C.ink);
    }
  };
  const wy = poleTop + 8;
  wire(poleX + 8, w, wy, 14, poleX + 8, w + 120);
  wire(poleX - 8, -1, wy, 14, poleX - 8, -120);
  wire(poleX + 8, w, wy + 2, 10, poleX + 8, w + 90);
  wire(poleX, w, poleTop + 15, 22, poleX, w + 160);
  // birds on the wire
  [0.34, 0.37, 0.58].forEach((f) => {
    const bx = Math.round(poleX + 8 + (w - poleX) * f);
    const u = (bx - poleX - 8) / (w + 120 - poleX - 8);
    const by = Math.round(wy + 14 * 4 * u * (1 - u)) - 3;
    px(g, bx, by + 1, C.ink, 3, 2);
    px(g, bx + 3, by, C.ink, 1, 2);
    px(g, bx - 1, by + 2, C.ink, 1, 1);
  });

  // pole
  for (let y = poleTop; y <= baseY; y++) {
    px(g, poleX - 1, y, C.wood0);
    px(g, poleX, y, y % 9 === 0 ? C.wood0 : C.wood1);
    px(g, poleX + 1, y, C.wood2);
  }
  // crossarm + braces + insulators
  px(g, poleX - 9, poleTop + 9, C.wood1, 19, 2);
  px(g, poleX - 9, poleTop + 9, C.wood2, 19, 1);
  px(g, poleX - 6, poleTop + 11, C.wood0, 1, 1);
  px(g, poleX - 5, poleTop + 12, C.wood0, 1, 1);
  px(g, poleX + 6, poleTop + 11, C.wood0, 1, 1);
  px(g, poleX + 5, poleTop + 12, C.wood0, 1, 1);
  [-8, -4, 4, 8].forEach((o) => {
    px(g, poleX + o, poleTop + 7, C.glass, 1, 2);
    px(g, poleX + o, poleTop + 6, C.cyan, 1, 1);
  });
  // lamp arm + cobra head
  px(g, poleX + 2, poleTop + 1, C.wood2, headX0 - poleX - 2, 1);
  px(g, poleX + 2, poleTop + 2, C.wood0, headX0 - poleX - 2, 1);
  px(g, headX0 + 1, poleTop, C.wood0, 8, 1);
  px(g, headX0, poleTop + 1, C.wood2, 10, 1);
  px(g, headX0, poleTop + 2, C.wood1, 10, 1);
  px(g, headX0 + 1, poleTop + 3, C.wood0, 8, 1);
  px(g, headX0 + 2, poleTop + 4, C.wood0, 1, 1);
  px(g, headX0 + 7, poleTop + 4, C.wood0, 1, 1);
  // base shadow
  for (let i = -6; i <= 6; i++) px(g, poleX + i, baseY, i % 2 ? C.grass0 : C.ink);

  const art = {
    ox: cw >= 760 ? Math.max(poleX + 34, w - 122) : Math.round((w - 110) / 2),
    base: Math.round(yG + (yR - yG) * 0.8),
  };

  return {
    art, w, h, yH, yG, yR, poleX, poleTop, baseY, lampX, lampY, headX0,
    sky: sky.c, front: fr.c, stars, clouds, hillLights,
  };
}

type Scene = ReturnType<typeof makeScene>;

const HEART = ["01010", "11111", "01110", "00100"];
function heart(g: CanvasRenderingContext2D, x: number, y: number, k: number, col: string) {
  HEART.forEach((row, r) =>
    [...row].forEach((c, i) => {
      if (c === "1") px(g, x + i * k, y + r * k, col, k, k);
    }),
  );
}

/** A volunteer sends help to a nonprofit: laptop -> arc of packets -> heart sign. */
function drawConnection(
  g: CanvasRenderingContext2D,
  ox: number,
  base: number,
  t: number,
  reduced: boolean,
  I: number,
) {
  const bx = ox + 72;
  const bw = 36;
  const bh = 30;
  const top = base - bh;
  const cycle = reduced ? 0.7 : (t % 3) / 3; // 0..1, packets arrive near 0.85
  const arrived = reduced || cycle > 0.82 || cycle < 0.12;

  // soft shadows under both
  for (let i = -9; i <= 9; i++) px(g, ox + 12 + i, base + 1, i % 2 ? C.dusk0 : C.night);
  for (let i = -2; i <= bw + 2; i++) px(g, bx + i, base + 1, i % 2 ? C.dusk0 : C.night);

  // ---- nonprofit building ----
  px(g, bx, top, C.violet1, bw, bh);
  for (let y = top; y < base; y++)
    for (let x = bx; x < bx + bw; x++)
      if (x > bx + bw - 6) px(g, x, y, C.violet0); // shaded side
  px(g, bx - 1, top - 2, C.magenta0, bw + 2, 3); // roof trim
  px(g, bx - 1, top - 2, C.magenta1, bw + 2, 1);
  px(g, bx, base - 1, C.dusk1, bw, 1);
  // windows (warm, twinkling)
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 4; col++) {
      const wx = bx + 3 + col * 7;
      const wy = top + 4 + row * 8;
      const on = reduced || Math.sin(t * 1.3 + col * 2.1 + row * 3.7) > -0.5;
      px(g, wx, wy, C.dusk0, 5, 5);
      px(g, wx + 1, wy + 1, on ? (arrived ? C.lamp4 : C.lamp3) : C.lamp0, 3, 3);
    }
  // door with warm light, steps
  px(g, bx + 14, base - 10, C.dusk0, 8, 10);
  px(g, bx + 15, base - 9, arrived ? C.lamp3 : C.lamp1, 6, 9);
  px(g, bx + 12, base - 1, C.violet0, 12, 1);
  px(g, bx + 11, base, C.dusk1, 14, 1);
  // sign pole + glowing heart
  px(g, bx + 17, top - 8, C.wood2, 2, 6);
  const pulse = arrived && (reduced || Math.sin(t * 9) > -0.2);
  glow(g, bx + 18, top - 12, 11, 9, pulse ? 0.7 : 0.35, "#ffc9a8", "#ee6aa8");
  heart(g, bx + 13, top - 16, 2, pulse ? C.blush : C.rose);
  px(g, bx + 13, top - 16 + 1, C.white, 2, 1);

  // ---- the volunteer ----
  const bob = reduced ? 0 : Math.round(Math.sin(t * 6) * 0.6 + 0.3);
  engineer(g, ox + 6, base - 16 + bob, "orange");
  // laptop on a little crate
  px(g, ox + 20, base - 5, C.wood2, 10, 5);
  px(g, ox + 20, base - 5, C.wood3, 10, 1);
  px(g, ox + 21, base - 11, C.dusk0, 8, 6);
  const scr = reduced || Math.sin(t * 7) > 0 ? C.cyan : C.lamp3;
  px(g, ox + 22, base - 10, scr, 6, 4);
  px(g, ox + 23, base - 9, C.dusk0, 2, 1);
  px(g, ox + 26, base - 8, C.dusk0, 1, 1);
  // </> glyph above their head
  const gl = reduced || Math.sin(t * 2.2) > -0.4 ? C.rose : C.magenta0;
  px(g, ox + 4, base - 25, gl, 1, 1); px(g, ox + 3, base - 24, gl, 1, 1); px(g, ox + 4, base - 23, gl, 1, 1);
  px(g, ox + 9, base - 26, gl, 1, 1); px(g, ox + 8, base - 24, gl, 1, 1); px(g, ox + 7, base - 22, gl, 1, 1);
  px(g, ox + 11, base - 25, gl, 1, 1); px(g, ox + 12, base - 24, gl, 1, 1); px(g, ox + 11, base - 23, gl, 1, 1);

  // ---- the connection: dotted arc + travelling packets ----
  const x0 = ox + 25, y0 = base - 12;
  const x1 = bx + 18, y1 = top - 14;
  const at = (u: number) => ({
    x: x0 + (x1 - x0) * u,
    y: y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 22,
  });
  for (let i = 0; i <= 44; i += 2) {
    const q = at(i / 44);
    px(g, q.x, q.y, C.magenta1, 2, 1);
    px(g, q.x, q.y + 1, C.violet1, 2, 1);
  }
  for (let k = 0; k < 4; k++) {
    const u = reduced ? 0.15 + k * 0.22 : (((t * 0.33 + k * 0.25) % 1) + 1) % 1;
    const q = at(u);
    px(g, q.x - 2, q.y - 2, k % 2 ? C.lamp3 : C.rose, 4, 4);
    px(g, q.x - 1, q.y - 1, C.lamp4, 2, 2);
    const tr = at(Math.max(0, u - 0.05));
    px(g, tr.x, tr.y, C.magenta1);
  }
  // hearts float up when help lands
  if (reduced) {
    heart(g, bx + 28, top - 24, 1, C.rose);
  } else {
    for (let k = 0; k < 2; k++) {
      const u = (((t * 0.33 + k * 0.5) % 1) + 1) % 1;
      if (u < 0.25) {
        g.globalAlpha = 1 - u * 4;
        heart(g, bx + 8 + k * 18 + Math.round(Math.sin(u * 12) * 2), top - 22 - Math.round(u * 40), 1, C.rose);
        g.globalAlpha = 1;
      }
    }
  }
  void I;
}

function flicker(t: number) {
  const k = Math.floor(t * 14);
  let f = 1;
  const r = hash2(k, 31);
  if (r < 0.07) f = 0.5 + 0.3 * hash2(k, 99);
  const phase = t % 8;
  if (phase > 7.3) f = Math.min(f, hash2(k, 5) < 0.55 ? 0.35 : 1);
  return f;
}

export default function DuskScene({ lit }: { lit: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const litRef = useRef(lit);
  const kick = useRef<(() => void) | null>(null);

  useEffect(() => {
    litRef.current = lit;
    kick.current?.();
  }, [lit]);

  useEffect(() => {
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const scratch = document.createElement("canvas");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let scene: Scene | null = null;
    let raf = 0;
    let last = 0;
    let glowI = litRef.current ? 1 : 0.55;
    let tNow = 0;

    const radial = (
      cx: number, cy: number, rx: number, ry: number, peak: number,
      inner: [number, number, number], outer: [number, number, number],
    ) => {
      const W = rx * 2 + 1;
      const H = ry * 2 + 1;
      scratch.width = W;
      scratch.height = H;
      const sg = scratch.getContext("2d")!;
      const img = sg.createImageData(W, H);
      const d = img.data;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const dx = (x - rx) / rx;
          const dy = (y - ry) / ry;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r >= 1) continue;
          const a = Math.pow(1 - r, 2.4) * peak;
          const q = a * 6;
          let lvl = Math.floor(q);
          if (q - lvl > bayer(x + cx, y + cy)) lvl++;
          if (lvl <= 0) continue;
          const col = lvl >= 4 ? inner : outer;
          const i = (y * W + x) * 4;
          d[i] = col[0];
          d[i + 1] = col[1];
          d[i + 2] = col[2];
          d[i + 3] = Math.min(255, (lvl / 6) * 0.9 * 255);
        }
      sg.putImageData(img, 0, 0);
      ctx.drawImage(scratch, cx - rx, cy - ry);
    };

    const render = (t: number) => {
      const s = scene;
      if (!s) return;
      const target = litRef.current ? 1 : 0.55;
      glowI = reduced ? target : glowI + (target - glowI) * 0.22;
      const f = reduced ? 1 : flicker(t);
      const I = glowI * (0.62 + 0.38 * f);

      ctx.drawImage(s.sky, 0, 0);

      // stars
      for (const st of s.stars) {
        const v = reduced ? 0.7 : Math.sin(t * st.sp + st.ph);
        if (v < -0.55) continue;
        const col = v > 0.55 ? C.white : v > -0.1 ? C.blush : C.magenta1;
        px(ctx, st.x, st.y, col);
        if (st.big && v > 0.2) {
          px(ctx, st.x - 1, st.y, C.rose);
          px(ctx, st.x + 1, st.y, C.rose);
          px(ctx, st.x, st.y - 1, C.rose);
          px(ctx, st.x, st.y + 1, C.rose);
        }
      }
      // clouds
      for (const c of s.clouds) {
        const span = s.w + c.wc;
        const x = Math.floor((c.x0 + (reduced ? 0 : t * c.speed)) % span) - c.wc;
        ctx.drawImage(c.sprite, x, c.y);
      }

      ctx.drawImage(s.front, 0, 0);

      // hill lights
      for (const l of s.hillLights) {
        const v = reduced ? 1 : Math.sin(t * l.sp + l.ph);
        if (v < -0.4) continue;
        ctx.globalAlpha = v > 0.3 ? 1 : 0.55;
        px(ctx, l.x, l.y, l.col);
        ctx.globalAlpha = 1;
      }

      // pole rim light from the lamp
      const reach = 14 + 40 * I;
      for (let y = s.poleTop; y <= s.baseY; y++) {
        const a = 1 - Math.abs(y - s.lampY) / reach;
        if (a <= 0.08) continue;
        const col = a > 0.72 ? C.lamp3 : a > 0.45 ? C.lamp2 : a > 0.22 ? C.lamp1 : C.lamp0;
        px(ctx, s.poleX + 1, y, col);
      }
      // head underside catches light
      px(ctx, s.headX0 + 1, s.poleTop + 3, I > 0.7 ? C.lamp2 : C.lamp0, 8, 1);

      // wet-road reflection of the lamp
      const streakCol = I > 0.85 ? C.lamp3 : C.lamp2;
      for (let y = s.yR + 2; y < s.h; y++) {
        const depth = y - s.yR;
        const k = reduced ? 0 : Math.floor(t * 5);
        if (hash2(y, k) < 0.32) continue;
        const wd = 1 + Math.floor(depth * 0.06) + (hash2(y, k + 7) < 0.4 ? 1 : 0);
        ctx.globalAlpha = Math.max(0, (0.75 - depth * 0.006) * I);
        px(ctx, s.lampX - Math.floor(wd / 2) - 1, y, streakCol, wd, 1);
        ctx.globalAlpha = 1;
      }

      // light pooling on the verge and road
      radial(
        s.lampX, s.yR - 1,
        Math.round(20 + 36 * I), Math.round(6 + 7 * I), 0.55 * I,
        [255, 170, 80], [255, 95, 40],
      );

      drawConnection(ctx, s.art.ox, s.art.base, t, reduced, I);

      // bulb + halo
      const bulb = I > 0.9 ? C.lamp4 : I > 0.7 ? C.lamp3 : I > 0.5 ? C.lamp2 : C.lamp1;
      px(ctx, s.headX0 + 3, s.poleTop + 4, bulb, 4, 1);
      radial(
        s.lampX, s.lampY,
        Math.round(26 + 36 * I), Math.round(26 + 36 * I), 0.3 + 0.7 * I,
        [255, 214, 130], [255, 84, 36],
      );
    };

    const build = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      const P = pixelSize(cw);
      const w = Math.ceil(cw / P);
      const h = Math.ceil(ch / P);
      cv.width = w;
      cv.height = h;
      cv.style.width = `${w * P}px`;
      cv.style.height = `${h * P}px`;
      ctx.imageSmoothingEnabled = false;
      scene = makeScene(w, h, cw);
      render(tNow);
    };

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      if (ts - last < 66) return; // ~15fps keeps it chunky and cheap
      last = ts;
      tNow = ts / 1000;
      render(tNow);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!reduced) raf = requestAnimationFrame(frame);
      else render(0);
    };

    kick.current = () => {
      if (reduced) render(0);
    };

    const ro = new ResizeObserver(() => build());
    ro.observe(el);
    const onMq = () => {
      reduced = mq.matches;
      start();
    };
    mq.addEventListener("change", onMq);
    build();
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      kick.current = null;
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden bg-[#120a2a]" aria-hidden="true">
      <canvas ref={canvas} className="block" style={{ imageRendering: "pixelated" }} />
    </div>
  );
}

