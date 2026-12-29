"use client";

import SceneCanvas from "./SceneCanvas";
import BackButton from "./BackButton";
import { SCENES } from "./scenes";
import type { Entry } from "@/lib/content";

export default function DetailPage({ entry, backHref }: { entry: Entry; backHref: string }) {
  let n = 0;
  const d = () => `${0.15 + 0.1 * n++}s`;
  return (
    <main className="relative isolate min-h-dvh overflow-hidden pb-[360px] lg:pb-24">
      <SceneCanvas paint={SCENES[entry.scene]} />
      <BackButton href={backHref} />
      <div className="page-top relative z-10 px-4 pt-20 sm:px-8 sm:pt-28 lg:pl-[max(32px,5vw)]">
        <article className="page-card pixel-box rise max-w-[580px] p-5 sm:p-8" aria-label={entry.title}>
          {entry.org && (
            <p className="font-pixel text-[0.6rem] leading-relaxed text-[#ffc15a]" style={{ textShadow: "2px 2px 0 #0b0618" }}>
              {entry.org.toUpperCase()}
            </p>
          )}
          {entry.dates && (
            <p className="font-pixel mt-3 text-[0.55rem] leading-relaxed text-[#ee6aa8]">{entry.dates}</p>
          )}
          <h1
            className="font-pixel mt-4 text-[clamp(0.95rem,3.6vw,1.4rem)] leading-[1.5] text-[#f3ecff]"
            style={{ textShadow: "3px 3px 0 #55228a" }}
          >
            {entry.title}
          </h1>

          {entry.paragraphs.map((p) => (
            <p key={p} className="page-body rise mt-5 text-[1.2rem] leading-relaxed text-[#f3ecff]" style={{ animationDelay: d() }}>
              {p}
            </p>
          ))}

          {entry.stack && (
            <ul className="rise mt-6 flex flex-wrap gap-x-3 gap-y-4" aria-label="Stack" style={{ animationDelay: d() }}>
              {entry.stack.map((s) => (
                <li key={s} className="pixel-chip">{s}</li>
              ))}
            </ul>
          )}

          {entry.bullets && (
            <div className="mt-7">
              <h2 className="font-pixel text-[0.6rem] text-[#6fd8e8]">{entry.bulletsTitle}</h2>
              <ul className="mt-4 space-y-3">
                {entry.bullets.map((b) => (
                  <li key={b} className="page-body rise flex gap-3 text-[1.15rem] leading-relaxed text-[#f3ecff]" style={{ animationDelay: d() }}>
                    <span className="pixel-bullet" aria-hidden />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {entry.note && <p className="mt-6 text-[1.05rem] italic text-[#f9a2bc]">{entry.note}</p>}

          {(entry.link || entry.extraLink) && (
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-6">
              {entry.extraLink && (
                <a href={entry.extraLink.href} target="_blank" rel="noreferrer" className="pixel-btn">
                  {entry.extraLink.label} <span className="blink" aria-hidden>▶</span>
                </a>
              )}
              {entry.link && (
                <a href={entry.link.href} target="_blank" rel="noreferrer" className="pixel-btn">
                  {entry.link.label} <span className="blink" aria-hidden>▶</span>
                </a>
              )}
            </div>
          )}
        </article>
      </div>
    </main>
  );
}
