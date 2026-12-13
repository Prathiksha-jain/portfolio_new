import { useState } from "react";
import Split from "../components/Split.jsx";
import { skills } from "../data/content.js";

function FlipCard({ skill, index }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flip">
      <button
        type="button"
        className={`flip__inner ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${skill.group}: ${skill.items.join(", ")}. ${skill.text}`}
      >
        <span className="flip__face flip__front glass">
          <span className="flip__num">{String(index + 1).padStart(2, "0")}</span>
          <span className="flip__title">{skill.group}</span>
          <span className="chips">
            {skill.items.map((it) => (
              <span className="chip" key={it}>
                {it}
              </span>
            ))}
          </span>
          <span className="flip__hint">Hover or tap to flip ↻</span>
        </span>
        <span className="flip__face flip__back">
          <span className="flip__title">{skill.group}</span>
          <span className="flip__text">{skill.text}</span>
        </span>
      </button>
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="section skills" data-scene>
      <div className="sec-inner" data-tilt-in>
        <div className="sec-head sec-head--center">
          <span className="sec-num" data-speed="0.25">02</span>
          <p className="eyebrow" data-reveal>What I work with</p>
          <Split as="h2" text="Skills & toolkit." className="sec-title" data-split />
          <p className="sec-sub" data-reveal>
            A stack shaped by building real systems — from model to interface.
          </p>
        </div>
        <div className="skills__grid" data-stagger>
          {skills.map((s, i) => (
            <FlipCard skill={s} index={i} key={s.group} />
          ))}
        </div>
      </div>
    </section>
  );
}
