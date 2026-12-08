"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SmartImage } from "@/components/common/SmartImage";
import { INTRO_EVENT } from "@/hooks/useIntroReady";

const SEEN = "sky-splash-seen";
/** When the curtain starts to rise; keep in step with the splash-exit delays in globals.css. */
const CURTAIN_MS = 2750;

/** Chalk dust thrown off by the lift. Derived from the index so server and client markup match. */
const DUST = Array.from({ length: 28 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  return {
    "--x": `${side * (9 + ((i * 7) % 15))}em`,
    "--dx": `${side * (1 + ((i * 5) % 9))}em`,
    "--dy": `${-(2 + ((i * 11) % 10))}em`,
    "--s": `${(2 + ((i * 3) % 5)) / 10}em`,
    "--d": `${(i % 7) * 25}ms`,
  } as CSSProperties;
});

/** Plates in loading order (inner to outer). Height/width are in em so the whole bar scales together. */
const PLATES = [
  { h: 17, w: 2.4, tone: "royal" },
  { h: 14, w: 2, tone: "steel" },
  { h: 10.5, w: 1.6, tone: "dark" },
];

function Side({ side }: { side: "left" | "right" }) {
  return (
    <div className={`splash-side splash-side-${side}`}>
      {PLATES.map((p, i) => (
        <span key={i} className={`splash-plate splash-plate-${p.tone}`} style={{ height: `${p.h}em`, width: `${p.w}em`, "--i": i } as CSSProperties} />
      ))}
      <span className="splash-collar" />
    </div>
  );
}

/**
 * First-visit intro: plates load onto a barbell, the bar is lifted, and the screen rises to reveal the site.
 * The animation is pure CSS so it starts on first paint and always ends, even before JavaScript loads.
 * Shown once per browser session; hidden entirely for reduced-motion users (see globals.css).
 */
export function SplashScreen({ name, logo }: { name: string; logo?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const [skipping, setSkipping] = useState(false);

  // Tell the page behind that it is about to be revealed, so its entrance can start.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const leave = () => {
      el.dataset.leaving = "true";
      window.dispatchEvent(new Event(INTRO_EVENT));
    };
    const elapsed = Number(el.getAnimations().find((a) => (a as CSSAnimation).animationName === "splash-exit")?.currentTime ?? CURTAIN_MS);
    const timer = window.setTimeout(leave, skipping ? 0 : Math.max(0, CURTAIN_MS - elapsed));
    return () => window.clearTimeout(timer);
  }, [skipping]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
      setDone(true);
      queueMicrotask(() => window.dispatchEvent(new Event(INTRO_EVENT)));
    };

    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
    } catch {}
    const exits = el.getAnimations().filter((a) => (a as CSSAnimation).animationName === (skipping ? "splash-skip" : "splash-exit"));
    // Already seen, or no animation to wait for (reduced motion): remove straight away.
    const wait = seen || exits.length === 0 ? Promise.resolve() : Promise.all(exits.map((a) => a.finished));
    wait.then(finish, () => {});

    if (!seen) document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSkipping(true);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [skipping, done]);

  if (done) return null;

  return (
    <>
      <div ref={ref} id="sky-splash" className={skipping ? "splash splash-skipping" : "splash"} suppressHydrationWarning>
        <p className="sr-only" role="status">
          Loading {name}
        </p>
        <div className="splash-curtain" aria-hidden />
        <div className="splash-panel" aria-hidden>
          <span className="splash-beam" />
          <div className="splash-stage">
            <p className="splash-weight">
              <span className="splash-kg" />
              <span className="splash-unit">kg</span>
            </p>

            <div className="splash-rig">
              <div className="splash-lift">
                <div className="splash-bar">
                  <span className="splash-shaft" />
                  <Side side="left" />
                  <Side side="right" />
                </div>
              </div>
              <span className="splash-dust">
                {DUST.map((style, i) => (
                  <i key={i} style={style} />
                ))}
              </span>
            </div>
            <span className="splash-floor" />

            <div className="splash-brand">
              {logo ? (
                <SmartImage src={logo} alt="" width={220} height={66} className="splash-logo mx-auto h-14 w-auto object-contain" priority />
              ) : (
                <>
                  <span className="splash-title">
                    {[..."SKY GYM"].map((c, i) => (
                      <span key={i} style={{ "--l": i } as CSSProperties}>
                        {c === " " ? "\u00a0" : c}
                      </span>
                    ))}
                  </span>
                  <span className="splash-subtitle">&amp; Fitness Center</span>
                </>
              )}
            </div>
          </div>
        </div>
        <button type="button" className="splash-skip" onClick={() => setSkipping(true)}>
          Skip intro
        </button>
      </div>
      {/* Runs while the HTML is parsed, so repeat visitors never see a flash of the splash. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("${SEEN}")==="1")document.getElementById("sky-splash").hidden=true}catch(e){}` }}
      />
    </>
  );
}
