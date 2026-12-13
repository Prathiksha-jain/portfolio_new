import { useEffect, useRef } from "react";
import Split from "../components/Split.jsx";
import { gsap, prefersReducedMotion } from "../lib/scroll.js";
import { certifications, experience } from "../data/content.js";

export default function Experience() {
  const root = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".timeline__fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true },
        }
      );
      gsap.utils.toArray(".tl-item__node").forEach((node) => {
        gsap.from(node, {
          scale: 0,
          rotate: 180,
          opacity: 0,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: { trigger: node, start: "top 70%", once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="section experience" data-scene ref={root}>
      <div className="sec-inner" data-tilt-in>
        <div className="sec-head sec-head--right">
          <span className="sec-num" data-speed="0.25">04</span>
          <p className="eyebrow" data-reveal>Experience & education</p>
          <Split as="h2" text="The journey so far." className="sec-title" data-split />
        </div>

        <ol className="timeline">
          <span className="timeline__line" aria-hidden="true">
            <span className="timeline__fill" />
          </span>
          {experience.map((e, i) => (
            <li className={`tl-item tl-item--${i % 2 ? "left" : "right"}`} key={e.title}>
              <span className={`tl-item__node tl-item__node--${e.kind}`} aria-hidden="true" />
              <article className="glass tl-card" data-side={i % 2 ? "left" : "right"}>
                <div className="tl-card__top">
                  <span className="tl-card__period">{e.period}</span>
                  {e.badge && <span className="tl-card__badge">{e.badge}</span>}
                  {e.kind === "work" && <span className="tl-card__badge tl-card__badge--live">Now</span>}
                </div>
                <h3>{e.title}</h3>
                <p className="tl-card__place">{e.place}</p>
                <p>{e.text}</p>
              </article>
            </li>
          ))}
        </ol>

        <div className="certs">
          <div className="sec-head sec-head--center">
            <p className="eyebrow" data-reveal>Certifications</p>
            <Split as="h2" text="Always learning." className="sec-title" data-split />
          </div>
          <ul className="certs__list" data-stagger>
            {certifications.map((c) => {
              const [name, issuer] = c.split(" — ");
              return (
                <li className="glass cert" key={c}>
                  <span className="cert__icon" aria-hidden="true">✦</span>
                  <strong>{name}</strong>
                  <small>{issuer}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
