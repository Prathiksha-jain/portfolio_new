import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Shared, mutable scroll + pointer state. The 3D scene reads it every
 * frame without causing React re-renders.
 */
export const scrollState = {
  y: 0,
  velocity: 0,
  progress: 0,
  // Fractional index of the section at the viewport centre (0 = hero).
  section: 0,
};

export const pointer = { x: 0, y: 0 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis = null;
let sectionCentres = [];

function measureSections() {
  const els = document.querySelectorAll("[data-scene]");
  sectionCentres = Array.from(els).map((el) => {
    // Pinned sections live inside a taller GSAP pin-spacer; measure that.
    const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
    const rect = box.getBoundingClientRect();
    return rect.top + window.scrollY + rect.height / 2;
  });
}

function updateSection() {
  const mid = scrollState.y + window.innerHeight / 2;
  const c = sectionCentres;
  if (!c.length) return;
  if (mid <= c[0]) {
    scrollState.section = 0;
    return;
  }
  for (let i = 0; i < c.length - 1; i++) {
    if (mid < c[i + 1]) {
      scrollState.section = i + (mid - c[i]) / (c[i + 1] - c[i]);
      return;
    }
  }
  scrollState.section = c.length - 1;
}

export function initScroll() {
  const onScroll = () => {
    scrollState.y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollState.progress = max > 0 ? scrollState.y / max : 0;
    updateSection();
  };

  let tick = null;
  if (!prefersReducedMotion()) {
    // lerp-based smoothing glides and settles gently; touch keeps native
    // momentum scrolling, which is already smooth and cheaper on phones.
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      syncTouch: false,
    });
    lenis.on("scroll", (e) => {
      scrollState.velocity = e.velocity;
      ScrollTrigger.update();
      onScroll();
    });
    tick = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const onResize = () => {
    measureSections();
    onScroll();
  };
  window.addEventListener("resize", onResize);
  ScrollTrigger.addEventListener("refresh", onResize);

  // Intercept in-page anchor links so they glide with Lenis.
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const target = id === "#" || id === "#top" ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    if (lenis)
      lenis.scrollTo(target, {
        offset: 0,
        duration: 1.8,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    else if (target === 0) window.scrollTo({ top: 0 });
    else target.scrollIntoView();
  };
  document.addEventListener("click", onClick);

  measureSections();
  onScroll();

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("click", onClick);
    ScrollTrigger.removeEventListener("refresh", onResize);
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function stopScroll() {
  lenis?.stop();
}

export function startScroll() {
  lenis?.start();
}

export { gsap, ScrollTrigger };
