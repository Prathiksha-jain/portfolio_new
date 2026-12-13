import { useEffect, useRef, useState } from "react";
import Split from "../components/Split.jsx";
import { useTilt } from "../lib/useTilt.js";
import { gsap } from "../lib/scroll.js";
import { projects } from "../data/content.js";

function ProjectCard({ p, i }) {
  const tilt = useRef(null);
  useTilt(tilt, 7);
  return (
    <article className="ring__card" style={{ "--i": i, "--hue": p.hue }}>
      <div className="pcard" ref={tilt}>
        <div className="pcard__glow" />
        <div className="pcard__top">
          <span className="pcard__num">{String(i + 1).padStart(2, "0")}</span>
          <span className="pcard__cat">{p.category}</span>
        </div>
        <h3 className="pcard__title">{p.title}</h3>
        <p className="pcard__desc">{p.description}</p>
        <p className="pcard__details">{p.details}</p>
        <div className="chips">
          {p.tech.map((t) => (
            <span className="chip" key={t}>
              {t}
            </span>
          ))}
        </div>
        {p.github ? (
          <a className="pcard__link" href={p.github} target="_blank" rel="noreferrer">
            View on GitHub <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="pcard__link pcard__link--muted">Private build</span>
        )}
        <div className="holo__glare" />
      </div>
    </article>
  );
}

export default function Projects() {
  const root = useRef(null);
  const ring = useRef(null);
  const [current, setCurrent] = useState(0);
  const n = projects.length;

  useEffect(() => {
    const mm = gsap.matchMedia();
    const step = 360 / n;

    mm.add("(min-width: 821px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray(".ring__card", root.current);
      const face = (rot) => {
        cards.forEach((card, i) => {
          const a = ((i * step + rot) * Math.PI) / 180;
          const c = Math.cos(a);
          card.style.opacity = String(0.08 + 0.92 * Math.max(0, c) ** 1.5);
          card.style.pointerEvents = c > 0.9 ? "auto" : "none";
          card.style.filter = `blur(${(1 - Math.max(0, c)) * 4}px)`;
        });
      };
      const state = { rot: 0 };
      face(0);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * n * 0.9}`,
          pin: true,
          scrub: 1,
          snap: { snapTo: 1 / (n - 1), duration: 0.6, ease: "power2.inOut", delay: 0.1 },
          invalidateOnRefresh: true,
          onUpdate: (self) => setCurrent(Math.round(self.progress * (n - 1))),
        },
      });
      tl.fromTo(
        ".ring-stage",
        { rotateX: 18, z: -500, opacity: 0.3 },
        { rotateX: 0, z: 0, opacity: 1, duration: 0.15, ease: "power2.out" }
      ).to(
        state,
        {
          rot: -step * (n - 1),
          duration: 1,
          ease: "none",
          onUpdate: () => {
            gsap.set(ring.current, { rotationY: state.rot });
            face(state.rot);
          },
        },
        0
      );

      return () => {
        cards.forEach((c) => {
          c.style.opacity = "";
          c.style.pointerEvents = "";
          c.style.filter = "";
        });
        gsap.set(ring.current, { clearProps: "transform" });
      };
    });

    mm.add("(max-width: 820px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray(".ring__card", root.current).forEach((card) => {
        gsap.from(card, {
          y: 60,
          z: -200,
          rotateX: 22,
          opacity: 0,
          transformPerspective: 1000,
          duration: 1.7,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 95%", once: true },
        });
      });
    });

    return () => mm.revert();
  }, [n]);

  return (
    <section id="projects" className="section projects" data-scene ref={root}>
      <div className="projects__head">
        <span className="sec-num">03</span>
        <p className="eyebrow" data-reveal>Selected work</p>
        <Split as="h2" text="Things I've built." className="sec-title" data-split />
        <p className="projects__lede" data-reveal>
          AI systems built for real industry problems — from safety-critical automotive code to
          private, on-prem translation.
        </p>
      </div>

      <div className="ring-stage">
        <div className="ring-pivot">
          <div className="ring" ref={ring} style={{ "--n": n }}>
            {projects.map((p, i) => (
              <ProjectCard p={p} i={i} key={p.title} />
            ))}
          </div>
        </div>
      </div>

      <div className="projects__hud" aria-hidden="true">
        <span className="projects__count">
          <b>{String(current + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
        </span>
        <span className="projects__dots">
          {projects.map((p, i) => (
            <i key={p.title} className={i === current ? "is-on" : ""} />
          ))}
        </span>
        <span className="projects__hint">Keep scrolling to rotate</span>
      </div>
    </section>
  );
}
