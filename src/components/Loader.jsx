import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/scroll.js";

export default function Loader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);

  useEffect(() => {
    const counter = { v: 0 };
    const minTime = prefersReducedMotion() ? 0.2 : 1.8;
    const fonts = document.fonts?.ready ?? Promise.resolve();

    const tl = gsap.timeline({ paused: true });
    tl.to(counter, {
      v: 100,
      duration: minTime,
      ease: "power2.inOut",
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
      },
    })
      .to(".loader__bar span", { scaleX: 1, duration: minTime, ease: "power2.inOut" }, 0)
      .to(".loader__mark, .loader__meta", { y: -40, opacity: 0, duration: 0.6, ease: "power3.in" })
      .to(".loader__panel", {
        yPercent: (i) => (i % 2 ? 100 : -100),
        duration: 1.1,
        ease: "expo.inOut",
        stagger: 0.05,
      })
      .add(() => onDone(), "-=0.85")
      .set(root.current, { display: "none" });

    fonts.then(() => tl.play());
    return () => tl.kill();
  }, [onDone]);

  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__panels">
        {Array.from({ length: 5 }).map((_, i) => (
          <span className="loader__panel" key={i} />
        ))}
      </div>
      <div className="loader__mark">
        <span>P</span>
        <span>J</span>
      </div>
      <div className="loader__meta">
        <span className="loader__label">Building the universe</span>
        <span className="loader__num" ref={num}>
          000
        </span>
        <div className="loader__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
