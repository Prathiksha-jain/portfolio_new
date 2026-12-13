import { useEffect, useState } from "react";
import { gsap } from "../lib/scroll.js";
import SocialIcons from "./SocialIcons.jsx";

const LINKS = [
  ["#home", "Home"],
  ["#about", "About"],
  ["#skills", "Skills"],
  ["#projects", "Work"],
  ["#experience", "Journey"],
  ["#contact", "Contact"],
];

export default function Nav({ ready }) {
  const [active, setActive] = useState("#home");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const els = LINKS.map(([h]) => document.querySelector(h)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));

    const bar = gsap.to(".nav__progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: true },
    });
    return () => {
      io.disconnect();
      bar.scrollTrigger?.kill();
      bar.kill();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    gsap.fromTo(
      ".nav",
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, delay: 0.6, ease: "expo.out" }
    );
  }, [ready]);

  return (
    <header className={`nav ${open ? "nav--open" : ""}`}>
      <a href="#home" className="nav__logo" aria-label="Back to top">
        <span>PJ</span>
      </a>
      <nav className="nav__links" aria-label="Sections">
        {LINKS.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className={active === href ? "is-active" : ""}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <SocialIcons className="nav__socials" />
      <a className="nav__cta" href="#contact">
        Let's talk <span aria-hidden="true">↗</span>
      </a>
      <button
        className="nav__toggle"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
      <span className="nav__progress" aria-hidden="true" />
    </header>
  );
}
