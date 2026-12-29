import { C, hash2 } from "@/lib/pixel";
import { bench, box, dither, ell, engineer, focalOrigin, glow, line, mk, px, sinN, vgrad } from "@/lib/draw";
import type { Painter } from "../SceneCanvas";

/** Draw a 2-link arm with a gripper. */
function arm(
  g: CanvasRenderingContext2D, bx: number, by: number, a1: number, a2: number, grip: number,
  body: string, shade: string, hi: string,
) {
  const L1 = 23, L2 = 19;
  const j1x = bx + Math.cos(a1) * L1, j1y = by + Math.sin(a1) * L1;
  const ex = j1x + Math.cos(a1 + a2) * L2, ey = j1y + Math.sin(a1 + a2) * L2;
  px(g, bx - 7, by - 1, "#303038", 14, 4); // base plate
  px(g, bx - 4, by - 6, shade, 8, 6);
  line(g, bx, by - 3, j1x, j1y, shade, 5);
  line(g, bx, by - 4, j1x, j1y - 1, body, 3);
  line(g, j1x, j1y, ex, ey, shade, 4);
  line(g, j1x, j1y - 1, ex, ey - 1, body, 2);
  [[bx, by - 3, 4], [j1x, j1y, 3], [ex, ey, 2]].forEach(([x, y, r]) => {
    ell(g, Math.round(x), Math.round(y), r + 1, r + 1, "#303038");
    ell(g, Math.round(x), Math.round(y), r, r, hi);
  });
  // gripper prongs
  const dir = a1 + a2;
  const sp = 0.25 + grip * 0.5;
  [-1, 1].forEach((s) => {
    const ax = ex + Math.cos(dir + s * sp) * 8, ay = ey + Math.sin(dir + s * sp) * 8;
    line(g, ex, ey, ax, ay, "#d0d0e0", 2);
  });
  return { ex, ey };
}

/** LeRobot SO-101: the engineer teleoperates the leader arm; the follower mirrors it while being repaired. */
export const paintLeRobot: Painter = (w, h, cw) => {
  const bg = mk(w, h);
  const g = bg.g;
  vgrad(g, w, 0, h, [C.ink, C.dusk0, C.wood0]);
  // lab wall: shelves + panel lights
  for (let y = 4; y < h * 0.7; y += 14) {
    px(g, 0, y, C.dusk1, w, 1);
    for (let x = 0; x < w; x += 8) if (hash2(x, y) < 0.1) px(g, x, y - 4, C.wood1, 5, 4);
  }
  for (let i = 0; i < 6; i++) px(g, Math.round(w * (0.05 + i * 0.17)), 3, C.lamp3, 8, 1);
  const Lw = 120, Lh = 92;
  const { ox, oy } = focalOrigin(w, h, cw, Lw, Lh);
  const floorY = Math.round(h * 0.86);
  for (let y = floorY; y < h; y++)
    for (let x = 0; x < w; x++) px(g, x, y, dither(C.wood1, C.wood0, (y - floorY) / (h - floorY), x, y));
  const benchY = oy + 70;
  bench(g, ox - 6, benchY, Lw + 12, floorY);

  return {
    render(ctx, t, reduced) {
      ctx.drawImage(bg.c, 0, 0);
      glow(ctx, ox + 60, oy + 20, 70, 50, 0.3, "#ffc15a", "#ff6a2a");
      ctx.save();
      ctx.translate(ox, oy);
      const T = reduced ? 1.2 : t;
      const pose = (tt: number) => ({
        a1: -1.2 + 0.45 * Math.sin(tt * 0.9),
        a2: 0.9 + 0.55 * Math.sin(tt * 1.3 + 1),
        gr: 0.5 + 0.5 * Math.sin(tt * 2),
      });
      const lead = pose(T);
      const fol = pose(T - 0.35);

      // engineer behind the arms
      const engX = 50, engY = 36;
      const engBob = reduced ? 0 : Math.round(sinN(t, 2));
      engineer(ctx, engX, engY + engBob, "orange");

      // follower (right): open service panel + loose wires
      const fbx = 98, fby = 68;
      arm(ctx, fbx, fby, Math.PI - fol.a1, -fol.a2, fol.gr, "#e8d8c8", "#8a7a6a", C.lamp3);
      px(ctx, fbx - 3, fby - 5, "#303038", 7, 4);
      px(ctx, fbx - 2, fby - 4, C.lamp2, 1, 1);
      px(ctx, fbx, fby - 4, C.cyan, 1, 1);
      px(ctx, fbx + 2, fby - 4, C.lamp1, 1, 1);

      // leader (left): handled by the engineer
      const lbx = 38, lby = 68;
      const le = arm(ctx, lbx, lby, lead.a1, lead.a2, lead.gr, "#c8d8ff", "#6a7ab0", C.cyan);

      line(ctx, engX + 10, engY + 10 + engBob, le.ex - 1, le.ey, C.skin0, 2);

      // dashed "teleop" link between arms with moving bits
      for (let x = 50; x < 78; x += 4) px(ctx, x, 22, sinN(t, 4, x * 0.3) > 0.5 || reduced ? C.cyan : C.violet1, 2, 1);
      const u = reduced ? 0.4 : (t * 0.6) % 1;
      px(ctx, 50 + u * 28, 21, C.white, 3, 3);

      // tools + parts on the bench
      px(ctx, 54, 64, "#303038", 9, 4); px(ctx, 54, 64, "#50506a", 9, 1);
      px(ctx, 64, 66, C.lamp2, 4, 2); px(ctx, 66, 62, C.n4, 1, 5); // screwdriver
      px(ctx, 104, 60, C.n3, 8, 8); box(ctx, 104, 60, 8, 8, C.n4); px(ctx, 106, 62, C.leaf2, 4, 4); // servo board
      // REC indicator (episode collection)
      const rec = reduced || Math.sin(t * 3) > 0;
      ell(ctx, 8, 6, 3, 3, rec ? C.lamp1 : "#4a1810");
      px(ctx, 14, 5, C.white, 9, 2);
      // sparks at the follower's elbow
      if (!reduced && Math.sin(t * 5.3) > 0.88) {
        px(ctx, fbx - 10, fby - 28, C.lamp4, 2, 2);
        px(ctx, fbx - 13, fby - 25, C.lamp3, 1, 1);
        px(ctx, fbx - 7, fby - 31, C.lamp2, 1, 1);
      }
      ctx.restore();
    },
  };
};
