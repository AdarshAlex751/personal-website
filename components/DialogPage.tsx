"use client";

import { useEffect, useState } from "react";
import SceneCanvas from "./SceneCanvas";
import BackButton from "./BackButton";
import { SCENES } from "./scenes";

/** Overworld + a FireRed dialogue box. Text types in; click or press a key to finish it. */
export default function DialogPage({
  heading, text, links, backHref,
}: {
  heading: string;
  text?: string;
  links?: { label: string; href: string }[];
  backHref: string;
}) {
  const [n, setN] = useState(0);
  const full = text ?? "";
  useEffect(() => {
    if (!full) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(full.length); return; }
    const id = setInterval(() => setN((v) => (v >= full.length ? v : v + 1)), 28);
    return () => clearInterval(id);
  }, [full]);
  const done = n >= full.length;

  return (
    <main className="relative isolate min-h-dvh overflow-hidden pb-16">
      <SceneCanvas paint={SCENES.town} />
      <BackButton href={backHref} />
      <div className="relative z-10 mx-auto page-top w-[min(720px,calc(100%-32px))] pt-20 sm:pt-28">
        <h1 className="font-pixel rise mb-8 text-[clamp(1rem,4vw,1.6rem)] text-[#f8f8f0]" style={{ textShadow: "4px 4px 0 #303038" }}>
          {heading}
        </h1>
        {text && (
          <div className="page-card fr-box rise p-5 sm:p-7" style={{ animationDelay: "0.15s" }} onClick={() => setN(full.length)}>
            <p className="min-h-[9rem] text-[clamp(1.25rem,3.4vw,1.6rem)] leading-[1.5]" aria-label={full}>
              <span aria-hidden>{full.slice(0, n)}</span>
              {done && <span className="blink ml-2 text-[#d83020]" aria-hidden>▼</span>}
            </p>
          </div>
        )}
        {links && (
          <div className="fr-box rise p-3 sm:p-4" style={{ animationDelay: "0.15s" }}>
            <ul>
              {links.map((l, i) => (
                <li key={l.label} className="border-b-4 border-dotted border-[#98a0c0]/60 last:border-b-0">
                  <a href={l.href} target={l.href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer" className="fr-item" data-sel={i === 0 ? undefined : undefined}>
                    <span className="cur" aria-hidden />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span>{l.label}</span>
                      <span className="[overflow-wrap:anywhere] text-[clamp(1rem,4vw,1.15rem)] leading-snug text-[#505868]" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
                        {l.href.replace(/^mailto:/, "").replace(/^https?:\/\//, "")}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
