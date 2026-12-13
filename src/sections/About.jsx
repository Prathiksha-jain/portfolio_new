import { useRef } from "react";
import Split from "../components/Split.jsx";
import { useTilt } from "../lib/useTilt.js";
import { about, personal } from "../data/content.js";

const PHOTO = `${import.meta.env.BASE_URL}profile.png`;

export default function About() {
  const card = useRef(null);
  useTilt(card, 12);

  return (
    <section id="about" className="section about" data-scene>
      <div className="sec-inner" data-tilt-in>
        <div className="sec-head">
          <span className="sec-num" data-speed="0.25">01</span>
          <p className="eyebrow" data-reveal>About me</p>
          <Split as="h2" text="Who I am." className="sec-title" data-split />
        </div>

        <div className="about__grid">
          <div className="about__photo" data-reveal>
            <div className="holo" ref={card} data-hot>
              <div className="holo__layer holo__bg" />
              <div className="holo__layer holo__rings">
                <span />
                <span />
                <span />
              </div>
              <img className="holo__layer holo__img" src={PHOTO} alt={`Portrait of ${personal.name}`} />
              <div className="holo__layer holo__tag">
                <strong>{personal.name}</strong>
                <span>{personal.location}</span>
              </div>
              <div className="holo__glare" />
            </div>
          </div>

          <div className="about__copy">
            <p className="about__lead" data-reveal>
              {about.lead}
            </p>
            <p className="about__body" data-reveal data-delay="0.1">
              {about.body}
            </p>

            <div className="stats" data-stagger>
              {about.stats.map((s) => (
                <div className="stat" key={s.label}>
                  <span className="stat__value">
                    <span data-count={s.value} data-decimals={s.decimals}>
                      {s.value}
                    </span>
                    {s.suffix}
                  </span>
                  <span className="stat__label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="about__cards" data-stagger>
          {about.cards.map((c, i) => (
            <article className="glass mini-card" key={c.label}>
              <span className="mini-card__num">0{i + 1}</span>
              <span className="mini-card__label">{c.label}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
