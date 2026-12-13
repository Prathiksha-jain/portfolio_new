import { useEffect, useRef } from "react";
import Split from "../components/Split.jsx";
import { gsap, prefersReducedMotion } from "../lib/scroll.js";
import { personal } from "../data/content.js";

export default function Hero({ ready }) {
  const root = useRef(null);

  // Entrance once the loader curtain opens
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".hero__title .wi", {
          yPercent: 110,
          rotateX: -95,
          z: -220,
          opacity: 0,
          duration: 1.9,
          stagger: 0.05,
        })
        .from(
          ".hero [data-intro]",
          { y: 40, rotateX: 30, opacity: 0, duration: 1.6, stagger: 0.12, transformPerspective: 900 },
          "-=1.3"
        )
        .from(".hero__scroll", { opacity: 0, y: 20, duration: 1 }, "-=0.8");
    }, root);
    return () => ctx.revert();
  }, [ready]);

  // As you scroll away, the hero sinks back into the scene
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // Sink back into the 3D scene as you scroll away
      gsap.to(".hero__inner", {
        yPercent: -16,
        z: -380,
        rotateX: 16,
        opacity: 0,
        filter: "blur(5px)",
        transformPerspective: 1200,
        transformOrigin: "50% 100%",
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 1 },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="home" className="hero" data-scene ref={root}>
      <div className="hero__inner">
        <p className="eyebrow" data-intro>
          <span className="pulse" /> Available for opportunities
        </p>
        <h1 className="hero__title" aria-label={personal.name}>
          <Split text={personal.first.toUpperCase()} chars className="hero__line" aria-hidden="true" />
          <Split
            text={personal.last.toUpperCase()}
            chars
            className="hero__line hero__line--outline"
            aria-hidden="true"
          />
        </h1>
        <p className="hero__role" data-intro>
          I build things where <em>technology</em> meets <em>creativity</em>.
        </p>
        <p className="hero__intro" data-intro>
          {personal.intro}
        </p>
        <div className="hero__cta" data-intro>
          <a href="#projects" className="btn btn--primary">
            Explore my work <span aria-hidden="true">↗</span>
          </a>
          <a href="#contact" className="btn btn--ghost">
            Get in touch
          </a>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll to explore</span>
        <i />
      </div>
    </section>
  );
}
