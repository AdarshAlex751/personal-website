/**
 * Shared pixel-art system. Every scene on the site draws from this one palette
 * and snaps to the same art-pixel size so the whole site reads as one game.
 */

export const C = {
  // ink + night
  ink: "#0b0618",
  night: "#120a2a",
  dusk0: "#1c1040",
  dusk1: "#2a1458",
  // violets -> magentas (sky)
  violet0: "#3b1a70",
  violet1: "#55228a",
  plum: "#7a2a9a",
  magenta0: "#a8329e",
  magenta1: "#cf3f9c",
  rose: "#ee6aa8",
  blush: "#f9a2bc",
  peach: "#ffc9a8",
  // the one warm lamp
  lamp0: "#b8301c",
  lamp1: "#ff4d24",
  lamp2: "#ff8a3a",
  lamp3: "#ffc15a",
  lamp4: "#fff0b0",
  // hills
  hill0: "#1a0f36",
  hill1: "#231247",
  hill2: "#2e1a5a",
  // grass
  grass0: "#16203f",
  grass1: "#1f2f58",
  grass2: "#2a4170",
  grass3: "#3c5c8e",
  // wet road
  road0: "#0d0820",
  road1: "#160d30",
  road2: "#241446",
  road3: "#3a1f62",
  // wood / metal
  wood0: "#1a0d1c",
  wood1: "#2d1626",
  wood2: "#46233a",
  wood3: "#6b3347",
  glass: "#9fb4ea",
  // blueprint
  bp0: "#14226b",
  bp1: "#1c2f8c",
  bp2: "#2f49c0",
  bpLine: "#cfe0ff",
  // noir greys
  n0: "#07070a",
  n1: "#14141a",
  n2: "#26262f",
  n3: "#44444f",
  n4: "#80808c",
  n5: "#c8c8d2",
  // overworld
  leaf0: "#1f5a3a",
  leaf1: "#2f8a55",
  leaf2: "#4fb070",
  leaf3: "#8fd890",
  water0: "#3a78c8",
  water1: "#7ab0f0",
  roof0: "#c8402c",
  roof1: "#e8644a",
  skin0: "#f0b890",
  skin1: "#c88a68",
  // ui
  white: "#f3ecff",
  cyan: "#6fd8e8",
} as const;

/** One art pixel = this many CSS pixels. Same on every scene. */
export const pixelSize = (width: number) => (width < 640 ? 3 : 4);

/** The utility pole's x position in art pixels (shared by canvas + layout). */
export const poleXArt = (width: number) => {
  const P = pixelSize(width);
  const css = Math.min(190, Math.max(28, width * 0.14));
  return Math.round(css / P);
};
/** Pole centre in CSS pixels, for positioning DOM that hangs off the pole. */
export const poleCenterCss = (width: number) => {
  const P = pixelSize(width);
  return poleXArt(width) * P + P / 2;
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2(a: number, b: number) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (((h ^ (h >>> 16)) >>> 0) % 100000) / 100000;
}

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
/** Ordered-dither threshold in (0,1) for a pixel. */
export const bayer = (x: number, y: number) => (BAYER[y & 3][x & 3] + 0.5) / 16;

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
