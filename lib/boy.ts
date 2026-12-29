/**
 * The boy on the cliff, traced from reference.png (mirrored to face right).
 * Drawn on the reference's own pixel grid (1 sprite pixel = 4 reference pixels)
 * and shown at 2 css px per sprite pixel, i.e. half the background's pixel size,
 * so the face keeps its detail. Shapes are filled with a no-anti-aliasing
 * rasteriser so every edge is a hard pixel; shading uses the same Bayer
 * dithering as the sky and hills.
 */

export const BOY_W = 86;
export const BOY_H = 124;
export const BOY_SCALE = 2; // css px per sprite pixel
export const BOY_FEET_X = 43; // sprite px: centre of the boots
export const BOY_FEET_Y = 120; // sprite px: sole of the boots

type RGB = [number, number, number];
type Pt = [number, number];

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// dusk palette: shadows and outlines are deep purple, never pure black
const COL = {
  out: hex("#1c1040"),
  outSoft: hex("#2a1458"),
  // hair: shadow / base / light / highlight
  hShadow: hex("#08040f"),
  hBase: hex("#1a1426"),
  hLight: hex("#352e4c"),
  hHi: hex("#5c5680"),
  // skin: base + 3 shades
  skin: hex("#f7c4a0"),
  skin1: hex("#e9a48c"), // under the fringe
  skin2: hex("#d1808c"), // under chin + jaw
  skin3: hex("#e4988e"), // around the ear
  earIn: hex("#d8788a"),
  blush: hex("#f09aa4"),
  lip: hex("#d4707c"),
  lipHi: hex("#f0948c"),
  eyeW: hex("#e4e0f6"),
  eyeW2: hex("#bcb4e2"),
  iris: hex("#b8662c"),
  irisD: hex("#6e2e3a"),
  shine: hex("#ffffff"),
  navy: hex("#2a2f6e"),
  navyD: hex("#1c1a4a"),
  navyL: hex("#3c4894"),
  pants: hex("#1c1040"),
  pantsL: hex("#2a1458"),
  boot: hex("#120a2a"),
  bootL: hex("#3b1a70"),
  rimOrange: hex("#ff8a3a"),
  rimGold: hex("#ffc15a"),
  rimPink: hex("#ee6aa8"),
  rimCool: hex("#7a2a9a"),
};

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const bayer = (x: number, y: number) => (BAYER[y & 3][x & 3] + 0.5) / 16;

class Raster {
  d: Uint8ClampedArray;
  constructor(public w: number, public h: number) {
    this.d = new Uint8ClampedArray(w * h * 4);
  }
  px(x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = c[0];
    this.d[i + 1] = c[1];
    this.d[i + 2] = c[2];
    this.d[i + 3] = 255;
  }
  solid(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0;
  }
  /** Even-odd scanline fill with no anti-aliasing; `mix` > 0 dithers toward c2. */
  poly(pts: Pt[], c: RGB, c2?: RGB, mix = 0) {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const yc = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc))
          xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]);
        const x1 = Math.round(xs[i + 1]);
        for (let x = x0; x < x1; x++) this.px(x, y, c2 && mix > bayer(x, y) ? c2 : c);
      }
    }
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, c2?: RGB, mix = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, c2 && mix > bayer(x, y) ? c2 : c);
      }
  }
  line(pts: Pt[], th: number, c: RGB) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n;
        const y = y0 + ((y1 - y0) * k) / n;
        const o = Math.floor(th / 2);
        for (let yy = 0; yy < th; yy++)
          for (let xx = 0; xx < th; xx++) this.px(Math.round(x) - o + xx, Math.round(y) - o + yy, c);
      }
    }
  }
}

const K = 0.25; // sprite px per reference px
const X0 = 440; // mirror axis (reference x that maps to sprite OX)
const OX = 4;
const OY = 1;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Draw the boy into an RGBA buffer. t = seconds; reduced = freeze motion. */
export function renderBoy(t: number, reduced: boolean): Uint8ClampedArray {
  const R = new Raster(BOY_W, BOY_H);
  const sway = (x: number, y: number, amp: number) => {
    if (reduced || amp === 0) return 0;
    const wgt = Math.pow(clamp01((y + 40) / 150), 1.3);
    return (Math.sin(t * 1.9 + y * 0.03) * 0.6 + Math.sin(t * 3.1 + x * 0.02) * 0.4 + 0.25) * amp * wgt;
  };
  const T = (pts: Pt[], amp = 0): Pt[] =>
    pts.map(([x, y]) => [Math.round((X0 - (x + sway(x, y, amp))) * K + OX), Math.round((y + 40) * K + OY)] as Pt);
  const poly = (pts: Pt[], c: RGB, amp = 0, c2?: RGB, mix = 0) => R.poly(T(pts, amp), c, c2, mix);
  const outline = (pts: Pt[], c: RGB, amp = 0) => {
    const q = T(pts, amp);
    R.line([...q, q[0]], 1, c);
  };
  const stroke = (pts: Pt[], th: number, c: RGB, amp = 0) => R.line(T(pts, amp), th, c);
  const ell = (cx: number, cy: number, rx: number, ry: number, c: RGB, c2?: RGB, mix = 0) =>
    R.ellipse((X0 - cx) * K + OX, (cy + 40) * K + OY, rx * K, ry * K, c, c2, mix);

  /* ---------------- body: navy top, dusk trousers, boots ---------------- */
  R.poly([[17, 69], [26, 66], [25, 99], [18, 99]], COL.navyD); // far arm
  R.poly([[25, 100], [41, 100], [40, 114], [25, 114]], COL.pants);
  R.poly([[42, 100], [57, 100], [58, 114], [43, 114]], COL.pantsL);
  R.poly([[23, 113], [41, 113], [42, 120], [21, 120]], COL.boot);
  R.poly([[42, 113], [59, 113], [66, 120], [42, 120]], COL.boot);
  R.poly([[23, 113], [41, 113], [41, 115], [23, 115]], COL.bootL);
  R.poly([[42, 113], [59, 113], [60, 115], [42, 115]], COL.bootL);
  R.poly([[26, 64], [56, 64], [62, 70], [64, 82], [61, 96], [57, 101], [24, 101], [20, 96], [18, 82], [20, 70]], COL.navy);
  R.poly([[18, 82], [20, 70], [26, 64], [30, 64], [28, 101], [24, 101], [20, 96]], COL.navyD, COL.navy, 0.35); // shaded back
  R.poly([[56, 64], [62, 70], [64, 82], [61, 96], [57, 101], [53, 101], [57, 82]], COL.navyL, COL.navy, 0.3); // sun side
  R.poly([[49, 66], [62, 68], [66, 86], [64, 99], [56, 100], [53, 86]], COL.navyL); // near arm
  R.poly([[49, 66], [53, 67], [55, 86], [56, 100], [52, 100], [50, 84]], COL.navy);
  R.ellipse(60, 103, 4, 4, COL.skin);
  R.ellipse(60, 105, 4, 2, COL.skin2);
  R.ellipse(40, 65, 13, 3.5, COL.navyD); // neckline

  /* ---------------- back hair mass (shadow shade) ---------------- */
  poly(
    [[150, 4], [170, -14], [200, -30], [240, -40], [290, -42], [340, -36], [385, -20], [418, 6], [436, 40], [440, 80],
      [436, 100], [446, 118], [436, 132], [447, 148], [432, 160], [440, 178], [420, 184], [424, 198], [402, 190],
      [396, 206], [376, 190], [364, 198], [354, 182], [348, 176], [342, 165], [320, 135], [300, 110],
      [262, 80], [240, 62], [214, 44], [194, 30], [168, 16]],
    COL.hShadow,
    3,
  );

  /* ---------------- skin: face + neck ---------------- */
  poly(
    [[186, 30], [180, 50], [178, 70], [177, 90], [176, 106], [168, 112], [158, 118], [149, 125], [153, 133], [162, 139],
      [165, 148], [170, 158], [172, 168], [178, 178], [186, 190], [193, 198], [205, 201], [238, 200], [246, 205], [250, 232],
      [348, 232], [347, 200], [340, 170], [318, 140], [300, 112], [262, 82], [240, 62], [215, 44], [200, 34]],
    COL.skin,
  );
  // skin tone 3: warm shade around the ear
  ell(320, 112, 30, 40, COL.skin3, COL.skin, 0.4);
  // skin tone 1: shadow cast under the fringe
  poly([[186, 30], [200, 38], [216, 50], [232, 64], [244, 68], [214, 68], [196, 58], [184, 44]], COL.skin1);
  poly([[190, 44], [210, 56], [226, 70], [200, 66], [188, 56]], COL.skin1, 0, COL.skin, 0.5);
  // skin tone 2: under chin, jaw and neck
  poly(
    [[205, 201], [240, 200], [262, 190], [290, 165], [300, 150], [318, 142], [335, 160], [347, 200], [347, 232], [250, 232], [246, 205]],
    COL.skin3,
  );
  poly([[205, 198], [240, 196], [262, 186], [290, 160], [300, 146], [300, 176], [270, 208], [244, 214], [206, 210]], COL.skin2, 0, COL.skin3, 0.55);
  poly([[196, 190], [214, 198], [240, 196], [262, 184], [250, 176], [226, 184], [206, 184]], COL.skin1, 0, COL.skin, 0.5); // jaw
  poly([[240, 178], [260, 172], [278, 158], [268, 182], [252, 188]], COL.skin1, 0, COL.skin, 0.3); // cheek into jaw

  /* ---------------- hair: curved tapered strands in 4 shades ---------------- */
  const strandPts = (S: Pt, E: Pt, C: Pt, w: number, dy = 0): Pt[] => {
    const N = 14;
    const L: Pt[] = [];
    const Rr: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = (1 - u) * (1 - u) * S[0] + 2 * (1 - u) * u * C[0] + u * u * E[0];
      const y = (1 - u) * (1 - u) * S[1] + 2 * (1 - u) * u * C[1] + u * u * E[1];
      const tx = 2 * (1 - u) * (C[0] - S[0]) + 2 * u * (E[0] - C[0]);
      const ty = 2 * (1 - u) * (C[1] - S[1]) + 2 * u * (E[1] - C[1]);
      const len = Math.hypot(tx, ty) || 1;
      const hw = (w / 2) * Math.sin(Math.PI * Math.pow(u, 0.75));
      L.push([x + (-ty / len) * hw, y + (tx / len) * hw + dy]);
      Rr.push([x - (-ty / len) * hw, y - (tx / len) * hw + dy]);
    }
    return [...L, ...Rr.reverse()];
  };
  type Strand = [Pt, Pt, Pt, number];
  const paint = (list: Strand[], c: RGB, amp: number, shadow = false) =>
    list.forEach(([S, E, C, w]) => {
      if (shadow) poly(strandPts(S, E, C, w, 7), COL.hShadow, amp);
      poly(strandPts(S, E, C, w), c, amp);
    });

  // back layer: long tapered tips down the nape (the wolf-cut ends)
  paint(
    [
      [[300, 100], [424, 190], [414, 118], 48],
      [[318, 112], [392, 206], [392, 146], 34],
      [[336, 122], [446, 168], [436, 132], 30],
      [[290, 60], [447, 130], [392, 62], 56],
      [[262, 20], [444, 80], [370, -6], 58],
    ],
    COL.hShadow,
    3,
  );
  // base layer: layered strands sweeping from the hairline up and back (puffed above the skull)
  paint(
    [
      [[256, 78], [384, 150], [342, 82], 40],
      [[236, 60], [432, 84], [322, 36], 48],
      [[214, 46], [424, 32], [300, 8], 48],
      [[200, 36], [388, -14], [262, -12], 46],
      [[190, 28], [336, -34], [232, -34], 42],
      [[178, 12], [262, -36], [178, -32], 36],
    ],
    COL.hBase,
    4,
    true,
  );
  // light layer: strands catching the sun along their upper edges
  paint(
    [
      [[258, 72], [396, 104], [336, 58], 18],
      [[234, 54], [416, 40], [310, 22], 20],
      [[216, 40], [384, -6], [282, -4], 20],
      [[200, 24], [326, -30], [240, -30], 18],
      [[184, 8], [256, -34], [186, -28], 14],
    ],
    COL.hLight,
    4,
  );
  // highlight layer: thin bright slivers
  paint(
    [
      [[246, 60], [380, 58], [320, 36], 7],
      [[224, 44], [344, 6], [274, 8], 7],
      [[206, 28], [302, -26], [244, -22], 7],
      [[190, 12], [244, -30], [190, -22], 6],
    ],
    COL.hHi,
    4,
  );
  // dark gaps between locks
  stroke([[262, 66], [330, 62], [392, 80]], 1, COL.hShadow, 4);
  stroke([[240, 50], [320, 30], [410, 38]], 1, COL.hShadow, 4);
  stroke([[220, 36], [300, 6], [372, -6]], 1, COL.hShadow, 4);
  /* ---------------- ear ---------------- */
  ell(322, 114, 22, 32, COL.out);
  ell(322, 114, 20, 30, COL.skin);
  ell(324, 118, 13, 21, COL.earIn, COL.skin3, 0.25);
  ell(328, 124, 7, 10, COL.skin2);
  R.line(T([[302, 96], [308, 84], [326, 82], [340, 92], [343, 112]], 0), 1, COL.skin2);

  poly([[300, 112], [348, 150], [350, 200], [330, 190], [316, 150]], COL.hShadow, 3);
  // front fringe: two locks hanging beside the forehead, with a sunlit edge
  poly(strandPts([188, 20], [138, 100], [136, 34], 40), COL.hBase, 8);
  poly(strandPts([186, 24], [140, 98], [146, 40], 18), COL.hLight, 8);
  poly(strandPts([184, 22], [136, 70], [144, 36], 7), COL.hHi, 8);
  outline(strandPts([188, 20], [138, 100], [136, 34], 40), COL.hShadow, 8);
  poly(strandPts([196, 30], [166, 102], [168, 52], 20), COL.hBase, 8);
  poly(strandPts([196, 30], [168, 100], [174, 50], 7), COL.hLight, 8);
  outline(strandPts([196, 30], [166, 102], [168, 52], 20), COL.hShadow, 8);
  // brow tuft
  poly(strandPts([194, 30], [230, 68], [218, 36], 20), COL.hBase, 6);
  poly(strandPts([196, 30], [226, 62], [216, 38], 8), COL.hLight, 6);
  outline(strandPts([194, 30], [230, 68], [218, 36], 20), COL.hShadow, 6);
  // sideburn in front of the ear
  poly(strandPts([284, 100], [320, 152], [312, 114], 20), COL.hBase, 4);
  poly(strandPts([286, 104], [312, 140], [304, 118], 7), COL.hLight, 4);
  outline(strandPts([284, 100], [320, 152], [312, 114], 20), COL.hShadow, 4);
  // flyaway strands
  stroke([[150, 0], [142, 10], [140, 18]], 1, COL.hHi, 6);
  stroke([[164, -6], [152, -14]], 1, COL.hLight, 6);
  stroke([[222, -38], [234, -46]], 1, COL.hLight, 6);
  stroke([[300, -44], [312, -50]], 1, COL.hHi, 6);

  /* ---------------- face features ---------------- */
  const blinking = !reduced && (t % 4.6) < 0.16;
  // eye
  poly([[204, 82], [224, 80], [241, 88], [244, 102], [235, 118], [217, 125], [205, 117], [199, 102]], COL.eyeW);
  poly([[232, 88], [241, 92], [243, 100], [233, 114], [226, 110]], COL.eyeW2);
  ell(212, 106, 12, 15, COL.iris);
  ell(211, 100, 11, 10, COL.irisD);
  ell(212, 113, 8, 4, COL.hLight);
  poly([[208, 88], [222, 88], [222, 98], [208, 98]], COL.shine); // white shine
  ell(217, 112, 3, 3, COL.shine);
  // upper lid + lashes
  poly([[188, 82], [204, 73], [224, 75], [243, 82], [248, 91], [238, 86], [222, 83], [206, 84], [194, 91]], COL.out);
  stroke([[242, 87], [250, 83]], 1, COL.out);
  stroke([[204, 118], [218, 121], [232, 113]], 1, COL.skin1);
  if (blinking) {
    poly([[192, 76], [246, 80], [246, 122], [192, 122]], COL.skin);
    stroke([[196, 98], [210, 104], [226, 102], [240, 94]], 2, COL.out);
  }
  // eyebrow
  stroke([[188, 60], [204, 54], [228, 56], [238, 62]], 2, COL.hShadow);
  // profile: forehead, nose, lips, chin
  stroke([[177, 92], [176, 106], [168, 112], [158, 118], [149, 125], [153, 133], [162, 139], [165, 148]], 1, COL.out);
  stroke([[165, 148], [170, 158], [172, 168], [178, 178], [186, 190], [193, 198], [205, 202], [238, 201]], 1, COL.out);
  // lips: upper (shaded) + lower (lit) with a small mouth line
  poly([[167, 152], [180, 154], [190, 158], [176, 160], [170, 158]], COL.lip);
  poly([[170, 160], [188, 160], [186, 168], [174, 170]], COL.lipHi, 0, COL.lip, 0.4);
  stroke([[168, 160], [190, 160]], 1, COL.skin2);
  stroke([[160, 130], [166, 131]], 1, COL.skin1); // nostril
  // pink blush
  ell(222, 124, 15, 6, COL.blush, COL.skin, 0.25);
  ell(182, 124, 8, 5, COL.blush, COL.skin, 0.35);

  /* ---------------- rim light: warm toward the sun (right), cool away (left) ---------------- */
  const out = new Raster(BOY_W, BOY_H);
  out.d.set(R.d);
  for (let y = 0; y < BOY_H; y++)
    for (let x = 0; x < BOY_W; x++) {
      if (!R.solid(x, y)) continue;
      const right = !R.solid(x + 1, y);
      const up = !R.solid(x, y - 1);
      const left = !R.solid(x - 1, y);
      if (right) out.px(x, y, y < 50 && !up ? COL.rimGold : COL.rimOrange);
      else if (up && x >= 38) out.px(x, y, COL.rimPink);
      else if (up) out.px(x, y, COL.rimCool);
      else if (left && y < 120) out.px(x, y, COL.rimCool);
    }
  return out.d;
}
