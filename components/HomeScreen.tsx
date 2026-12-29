"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import SceneCanvas from "./SceneCanvas";
import BoyCanvas from "./BoyCanvas";
import { homeLayout, paintHome } from "./scenes/home";
import { LINKS } from "@/lib/content";

const ITEMS: { label: string; href: string; ext?: boolean }[] = [
  { label: "PROJECTS", href: "/projects" },
  { label: "ABOUT ME", href: "/about" },
  { label: "EXPERIENCE", href: "/experience" },
  { label: "CONTACT", href: "/contact" },
  { label: "GITHUB", href: LINKS.github, ext: true },
  { label: "LINKEDIN", href: LINKS.linkedin, ext: true },
  { label: "RESUME", href: LINKS.resume, ext: true },
];

export default function HomeScreen() {
  const router = useRouter();
  const [sel, setSel] = useState(0);
  const [monB, setMonB] = useState(520);
  const [width, setWidth] = useState(0);
  const [vh, setVh] = useState(900);
  const mon = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (i: number) => {
      const it = ITEMS[i];
      if (it.ext) window.open(it.href, "_blank", "noopener,noreferrer");
      else router.push(it.href);
    },
    [router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "s") {
        e.preventDefault();
        setSel((v) => (v + 1) % ITEMS.length);
      } else if (e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        setSel((v) => (v + ITEMS.length - 1) % ITEMS.length);
      } else if (e.key === "Enter" || e.key === " " || e.key === "z") {
        e.preventDefault();
        setSel((v) => {
          go(v);
          return v;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    const el = mon.current!;
    const set = () => {
      setMonB(Math.round(el.getBoundingClientRect().bottom + window.scrollY));
      setWidth(document.documentElement.clientWidth);
      setVh(window.innerHeight);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

  return (
    <main className="home-main relative isolate min-h-svh overflow-hidden pb-[420px]">
      <SceneCanvas paint={paintHome} params={[monB, vh]} />
      {width > 0 && (() => {
        const L = homeLayout(width, monB, vh);
        return <BoyCanvas left={L.spriteLeft} top={L.spriteTop} scale={L.scale} />;
      })()}
      <div className="home-wrap relative z-10 mx-auto w-[min(540px,calc(100%-48px))] pt-10">
        <div ref={mon} className="home-mon crt rise p-5 sm:p-7">
          <p className="home-label font-pixel text-[0.55rem] tracking-widest text-[#ff8a3a]">
            ▸ PLAYER 1 ◂
          </p>
          <h1
            className="home-name font-pixel mt-4 text-[clamp(1.2rem,5.4vw,2rem)] leading-[1.35] text-[#f3ecff]"
            style={{ textShadow: "4px 4px 0 #a8329e" }}
          >
            ADARSH{" "}
            <br />
            ALEX
          </h1>
          <p className="home-tag mt-4 text-[1.05rem] italic text-[#f9a2bc]">
            Engineer. Builder. Still getting lost on purpose.
          </p>
          <nav aria-label="Main menu" className="home-nav mt-6 border-t-4 border-dashed border-[#46233a] pt-4">
            <ul className="home-list">
              {ITEMS.map((it, i) => (
                <li key={it.label}>
                  <button
                    className="crt-item"
                    data-sel={sel === i}
                    onMouseEnter={() => setSel(i)}
                    onFocus={() => setSel(i)}
                    onClick={() => go(i)}
                  >
                    <span className="cur" aria-hidden />
                    {it.label}
                    {it.ext && <span className="ml-auto text-[0.55rem] opacity-60">↗</span>}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <p className="home-hint font-pixel mt-5 text-[0.5rem] leading-relaxed text-[#9a86c8]">
            ▲▼ MOVE &nbsp; ENTER: A
          </p>
        </div>
      </div>
    </main>
  );
}
