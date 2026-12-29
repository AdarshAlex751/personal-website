"use client";

import { useEffect, useRef } from "react";
import { BOY_H, BOY_W, renderBoy } from "@/lib/boy";

/** The boy sprite, drawn on its own crisp canvas (1 sprite pixel = 2 css pixels). */
export default function BoyCanvas({ left, top, scale }: { left: number; top: number; scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let raf = 0;
    let last = 0;
    const draw = (t: number) => {
      const data = renderBoy(t, reduced);
      const img = ctx.createImageData(BOY_W, BOY_H);
      img.data.set(data);
      ctx.putImageData(img, 0, 0);
    };
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      if (ts - last < 66) return;
      last = ts;
      draw(ts / 1000);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw(0);
      else raf = requestAnimationFrame(frame);
    };
    const onMq = () => {
      reduced = mq.matches;
      start();
    };
    mq.addEventListener("change", onMq);
    start();
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      width={BOY_W}
      height={BOY_H}
      aria-hidden="true"
      className="pointer-events-none absolute z-[5]"
      style={{ left, top, width: BOY_W * scale, height: BOY_H * scale, imageRendering: "pixelated" }}
    />
  );
}
