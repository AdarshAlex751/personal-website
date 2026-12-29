"use client";

import BackButton from "./BackButton";
import { useEffect, useRef, useState } from "react";
import DuskScene from "./DuskScene";
import { poleCenterCss } from "@/lib/pixel";

const BUILT = [
  "An AI help assistant and a replayable guided tour for new users",
  "Reliable notification emails: each one is tracked so it isn't skipped or sent twice",
  "Opt-in contact sharing, so login emails stay private",
  "A history of application milestones and decisions",
  "Image upload and cropping for logos and avatars",
];
const STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase"];

export default function BuildUmassSection() {
  const section = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(false);

  // keep the DOM (bracket + timeline node) locked to the canvas pole
  useEffect(() => {
    const el = section.current!;
    const set = () =>
      el.style.setProperty("--pole-x", `${poleCenterCss(el.clientWidth)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section
      ref={section}
      className="relative isolate min-h-dvh overflow-hidden pb-[48svh] sm:pb-[34svh]"
      style={{ ["--pole-x" as string]: "clamp(28px, 14%, 190px)" }}
    >
      <DuskScene lit={lit} />

      <BackButton href="/experience" />

      <div className="relative z-10 pt-[148px]">
        {/* timeline node sits on the pole */}
        <span
          aria-hidden
          className="node absolute top-[calc(148px+34px)] h-4 w-4 bg-[#ff8a3a]"
          style={{
            left: "calc(var(--pole-x) - 8px)",
            boxShadow: "inset -3px -3px 0 #b8301c, inset 3px 3px 0 #ffc15a",
          }}
        />

        <div className="ml-[calc(var(--pole-x)+30px)] mr-5 max-w-[720px] sm:mr-8">
          {/* hanger brackets from the pole to the card */}
          <div className="relative">
            <span
              aria-hidden
              className="absolute -left-[30px] top-[38px] h-[8px] w-[30px] bg-[#46233a]"
              style={{ boxShadow: "0 4px 0 #1a0d1c, 0 -2px 0 #6b3347" }}
            />
            <span
              aria-hidden
              className="absolute -left-[30px] top-[calc(100%-70px)] h-[8px] w-[30px] bg-[#46233a]"
              style={{ boxShadow: "0 4px 0 #1a0d1c, 0 -2px 0 #6b3347" }}
            />

            <article
              tabIndex={0}
              aria-label="Software Developer at BUILD UMass"
              data-lit={lit}
              onMouseEnter={() => setLit(true)}
              onMouseLeave={() => setLit(false)}
              onFocus={() => setLit(true)}
              onBlur={() => setLit(false)}
              className="page-card pixel-box rise p-5 sm:p-8"
            >
              <p
                className="font-pixel text-[0.6rem] tracking-wide text-[#ffc15a]"
                style={{ textShadow: "2px 2px 0 #0b0618" }}
              >
                EXPERIENCE
              </p>
              <h1
                className="font-pixel mt-4 text-[clamp(0.95rem,3.6vw,1.45rem)] leading-[1.5] text-[#f3ecff]"
                style={{ textShadow: "3px 3px 0 #55228a" }}
              >
                Software Developer
              </h1>
              <h2
                className="font-pixel mt-2 text-[clamp(0.75rem,2.8vw,1rem)] leading-[1.5] text-[#ee6aa8]"
                style={{ textShadow: "2px 2px 0 #0b0618" }}
              >
                BUILD UMass
              </h2>

              <div className="mt-7">
                <h3 className="font-pixel text-[0.6rem] text-[#6fd8e8]">HSF PROJECT</h3>
                <p className="mt-3 page-body text-[1.15rem] leading-relaxed text-[#f3ecff]">
                  A platform for the Human Service Forum that connects nonprofits with
                  volunteers who have technical skills.
                </p>
              </div>

              <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-4" aria-label="Stack">
                {STACK.map((s) => (
                  <li key={s} className="pixel-chip">
                    {s}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <h3 className="font-pixel text-[0.6rem] text-[#6fd8e8]">WHAT I BUILT</h3>
                <ul className="mt-4 space-y-3">
                  {BUILT.map((b, i) => (
                    <li
                      key={b}
                      className="page-body rise flex gap-3 text-[1.1rem] leading-relaxed text-[#f3ecff]"
                      style={{ animationDelay: `${0.35 + i * 0.12}s` }}
                    >
                      <span className="pixel-bullet" aria-hidden />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-9">
                <a
                  href="https://github.com/JashKotadiya/HSF-Project"
                  target="_blank"
                  rel="noreferrer"
                  className="pixel-btn"
                >
                  VIEW REPO <span className="blink" aria-hidden>▶</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
