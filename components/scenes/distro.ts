import { C } from "@/lib/pixel";
import { box, dither, engineer, focalOrigin, line, mk, px, sinN } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

/** DistroML: a crew of original engineers (one per node) around a coordinator, linked by cables. */
export const paintDistro: Painter = (w, h, cw) => {
  const bg = mk(w, h);
  const g = bg.g;
  // sage field with diamond lattice, framed like a game card
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = (x + y) % 16 === 0 || (x - y + 1600) % 16 === 0;
      px(g, x, y, d ? "#9bb894" : dither("#86a67e", "#8cad84", 0.5, x, y));
    }
  const frame = "#cfc4b0";
  px(g, 0, 0, frame, w, 5); px(g, 0, h - 5, frame, w, 5);
  px(g, 0, 0, frame, 5, h); px(g, w - 5, 0, frame, 5, h);
  box(g, 5, 5, w - 10, h - 10, "#8a8068");
  [[8, 8], [w - 16, 8], [8, h - 16], [w - 16, h - 16]].forEach(([x, y]) => {
    box(g, x, y, 8, 8, "#8a8068");
    px(g, x + 3, y + 3, "#8a8068", 2, 2);
  });

  const Lw = 120, Lh = 92;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  const server = { x: 60, y: 38 };
  const nodes = [
    { x: 12, y: 8, j: "orange", prop: "laptop" },
    { x: 96, y: 8, j: "cyan", prop: "crate" },
    { x: 6, y: 62, j: "magenta", prop: "spark" },
    { x: 100, y: 62, j: "green", prop: "paper" },
    { x: 54, y: 74, j: "yellow", prop: "fan" },
  ];
  const cableCol = ["#e8644a", "#3a9ab0", "#a8329e", "#2f8a55", "#c89a2a"];

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      ctx.save();
      ctx.translate(ox, oy);
      // cables: L-shaped, drawn under everything
      nodes.forEach((n, i) => {
        const sx = server.x + 7, sy = server.y + 14;
        const nx = n.x + 5, ny = n.y + 17;
        px(ctx, nx, ny, "#303038", 1, 1);
        line(ctx, nx, ny, nx, sy, "#303038");
        line(ctx, nx, sy, sx, sy, "#303038");
        line(ctx, nx + 1, ny, nx + 1, sy + 1, cableCol[i]);
        line(ctx, nx, sy + 1, sx, sy + 1, cableCol[i]);
        // packets run both ways
        const len = Math.abs(sy - ny) + Math.abs(sx - nx);
        for (let k = 0; k < 2; k++) {
          const u = reduced ? 0.3 + k * 0.4 : (t * 0.35 + i * 0.17 + k * 0.5) % 1;
          const d = (k ? 1 - u : u) * len;
          const vert = Math.abs(sy - ny);
          const [pxX, pyY] =
            d < vert
              ? [nx + 1, ny + Math.sign(sy - ny) * d]
              : [nx + Math.sign(sx - nx) * (d - vert), sy + 1];
          px(ctx, pxX - 1, pyY - 1, C.white, 3, 3);
          px(ctx, pxX, pyY, cableCol[i], 1, 1);
        }
      });

      // coordinator rack
      const { x: sx0, y: sy0 } = server;
      px(ctx, sx0, sy0, "#50506a", 16, 22);
      box(ctx, sx0, sy0, 16, 22, "#303038");
      for (let r = 0; r < 4; r++) {
        px(ctx, sx0 + 2, sy0 + 3 + r * 5, "#303038", 12, 3);
        const on = reduced || sinN(t, 4 + r, r * 1.7) > 0.35;
        px(ctx, sx0 + 3, sy0 + 4 + r * 5, on ? C.leaf3 : "#2f5a40", 2, 1);
        px(ctx, sx0 + 6, sy0 + 4 + r * 5, r % 2 ? C.lamp3 : C.cyan, 1, 1);
        px(ctx, sx0 + 9, sy0 + 4 + r * 5, "#8a8aa0", 4, 1);
      }
      px(ctx, sx0 + 2, sy0 + 22, "#303038", 12, 2);

      // workers
      nodes.forEach((n, i) => {
        const bob = reduced ? 0 : Math.round(sinN(t, 3, i * 1.3));
        engineer(ctx, n.x, n.y + bob, n.j, n.x > 60);
        const ax = n.x + (n.x > 60 ? -9 : 12), ay = n.y + 8 + bob;
        if (n.prop === "laptop") {
          px(ctx, ax, ay, "#303038", 8, 5);
          px(ctx, ax + 1, ay + 1, sinN(t, 8) > 0.5 ? C.cyan : C.lamp3, 6, 3);
          px(ctx, ax - 1, ay + 5, "#50506a", 10, 1);
        } else if (n.prop === "crate") {
          const cx = ax + (reduced ? 0 : Math.round(Math.sin(t * 1.5) * 3));
          px(ctx, cx, ay, "#c89a2a", 7, 6);
          box(ctx, cx, ay, 7, 6, "#6b4a10");
          px(ctx, cx + 3, ay, "#6b4a10", 1, 6);
        } else if (n.prop === "spark") {
          px(ctx, ax + 1, ay + 3, "#50506a", 7, 2);
          if (reduced || sinN(t, 7) > 0.6) {
            px(ctx, ax + 7, ay, C.lamp4, 1, 1);
            px(ctx, ax + 9, ay + 2, C.lamp3, 1, 1);
            px(ctx, ax + 8, ay - 1, C.lamp2, 1, 1);
          }
        } else if (n.prop === "paper") {
          const flip = !reduced && Math.sin(t * 2) > 0.6;
          px(ctx, ax, ay, "#f8f8f0", flip ? 4 : 7, 8);
          box(ctx, ax, ay, flip ? 4 : 7, 8, "#303038");
          for (let r = 0; r < 3; r++) px(ctx, ax + 1, ay + 2 + r * 2, "#98a0c0", flip ? 2 : 5, 1);
        } else {
          const f = reduced ? 0 : Math.floor(t * 8) % 2;
          px(ctx, ax + 1, ay, "#303038", 8, 8);
          px(ctx, ax + (f ? 4 : 2), ay + 1, "#a0a0b8", 1, 6);
          px(ctx, ax + 2, ay + (f ? 2 : 4), "#a0a0b8", 6, 1);
          px(ctx, ax + 4, ay + 4, C.lamp2, 2, 2);
        }
      });
      ctx.restore();
    },
  };
};
