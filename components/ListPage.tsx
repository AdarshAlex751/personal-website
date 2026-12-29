"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import SceneCanvas from "./SceneCanvas";
import BackButton from "./BackButton";
import { SCENES } from "./scenes";

export type ListItem = { href: string; title: string; blurb: string; ext?: boolean };

/** FireRed-style menu over the overworld. Arrows + Enter or click. */
export default function ListPage({
  heading, items, backHref,
}: { heading: string; items: ListItem[]; backHref: string }) {
  const router = useRouter();
  const [sel, setSel] = useState(0);
  const go = (i: number) => {
    const it = items[i];
    if (it.ext) window.open(it.href, "_blank", "noopener,noreferrer");
    else router.push(it.href);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "s") { e.preventDefault(); setSel((v) => (v + 1) % items.length); }
      else if (e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); setSel((v) => (v + items.length - 1) % items.length); }
      else if (e.key === "Enter" || e.key === " " || e.key === "z") { e.preventDefault(); setSel((v) => { go(v); return v; }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  return (
    <main className="relative isolate min-h-dvh overflow-hidden pb-16">
      <SceneCanvas paint={SCENES.town} />
      <BackButton href={backHref} />
      <div className="relative z-10 mx-auto page-top w-[min(720px,calc(100%-32px))] pt-20 sm:pt-28">
        <h1 className="font-pixel rise mb-8 text-[clamp(1rem,4vw,1.6rem)] text-[#f8f8f0]" style={{ textShadow: "4px 4px 0 #303038" }}>
          {heading}
        </h1>
        <div className="fr-box rise p-3 sm:p-4" style={{ animationDelay: "0.15s" }}>
          <ul role="menu">
            {items.map((it, i) => (
              <li key={it.href} role="none" className="border-b-4 border-dotted border-[#98a0c0]/60 last:border-b-0">
                <button
                  role="menuitem"
                  className="fr-item"
                  data-sel={sel === i}
                  onMouseEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  onClick={() => go(i)}
                >
                  <span className="cur" aria-hidden />
                  <span className="flex flex-col gap-2">
                    <span>{it.title.toUpperCase()}</span>
                    <span className="text-[1.15rem] normal-case leading-snug text-[#505868]" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
                      {it.blurb}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
