"use client";

import { useEffect, useRef } from "react";
import { pixelSize } from "@/lib/pixel";

export type Scene = {
  render: (ctx: CanvasRenderingContext2D, t: number, reduced: boolean) => void;
};
/** w,h in art pixels; cw = container css width; params = caller numbers (css px). */
export type Painter = (w: number, h: number, cw: number, params: number[]) => Scene;

export default function SceneCanvas({
  paint,
  params = [],
}: {
  paint: Painter;
  params?: number[];
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = params.join(",");

  useEffect(() => {
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let scene: Scene | null = null;
    let raf = 0;
    let last = 0;
    let tNow = 0;

    const draw = (t: number) => scene?.render(ctx, t, reduced);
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
      try {
        scene = paint(w, h, cw, params);
        draw(tNow);
      } catch (e) {
        console.error("scene error", e);
      }
    };
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      if (ts - last < 66) return;
      last = ts;
      tNow = ts / 1000;
      draw(tNow);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw(0);
      else raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(build);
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
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint, key]);

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden bg-[#0b0618]" aria-hidden="true">
      <canvas ref={canvas} className="block" style={{ imageRendering: "pixelated" }} />
    </div>
  );
}
