import { gsap, ScrollTrigger, prefersReducedMotion } from "./scroll.js";

/*
 * Declarative scroll reveals. Mark elements in JSX with:
 *   data-split          words (built by <Split>) rise softly into place
 *   data-reveal         element rises and fades in
 *   data-stagger        children rise in, one after another
 *   data-side="left|right"  slides in gently from that side
 *   data-count="9.3"    number counts up (data-decimals="1")
 *   data-speed="0.3"    scrubbed parallax
 *   data-tilt-in        block settles from a slight tilt as it enters
 *
 * Motion is deliberately small and slow so content glides in rather
 * than jumping. Small screens get a flatter, lighter version.
 */
const EASE = "power3.out";

export function initReveals(root) {
  if (prefersReducedMotion()) {
    root.querySelectorAll("[data-count]").forEach((el) => {
      el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.decimals || 0));
    });
    return () => {};
  }

  const small = window.matchMedia("(max-width: 820px)").matches;
  const ctx = gsap.context(() => {
    // Start a little before the element is fully on screen, so it is
    // already settling as the reader arrives.
    const once = (trigger, start = small ? "top 95%" : "top 90%") => ({ trigger, start, once: true });

    gsap.utils.toArray("[data-split]").forEach((el) => {
      gsap.from(el.querySelectorAll(".wi"), {
        yPercent: small ? 60 : 90,
        rotateX: small ? -50 : -80,
        opacity: 0,
        duration: 1.6,
        ease: EASE,
        stagger: 0.035,
        scrollTrigger: once(el),
      });
    });

    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: small ? 40 : 60,
        z: small ? -120 : -200,
        rotateX: small ? 14 : 22,
        opacity: 0,
        transformPerspective: 1200,
        duration: 1.7,
        delay: Number(el.dataset.delay || 0),
        ease: EASE,
        scrollTrigger: once(el),
      });
    });

    gsap.utils.toArray("[data-stagger]").forEach((group) => {
      gsap.from(group.children, {
        y: small ? 50 : 90,
        z: small ? -160 : -320,
        rotateX: small ? 16 : 20,
        rotateY: small ? 0 : (i) => (i % 2 ? 18 : -18),
        opacity: 0,
        transformPerspective: 1200,
        duration: 1.8,
        ease: EASE,
        stagger: small ? 0.1 : 0.14,
        scrollTrigger: once(group, small ? "top 92%" : "top 88%"),
      });
    });

    gsap.utils.toArray("[data-side]").forEach((el) => {
      const dir = el.dataset.side === "left" ? -1 : 1;
      gsap.from(el, {
        x: small ? 30 : 110 * dir,
        y: small ? 30 : 0,
        z: small ? -140 : -260,
        rotateY: small ? -25 : -42 * dir,
        opacity: 0,
        transformPerspective: 1200,
        transformOrigin: small || dir > 0 ? "0% 50%" : "100% 50%",
        duration: 1.8,
        ease: EASE,
        scrollTrigger: once(el, small ? "top 92%" : "top 86%"),
      });
    });

    gsap.utils.toArray("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const dec = Number(el.dataset.decimals || 0);
      const obj = { v: 0 };
      el.textContent = (0).toFixed(dec);
      gsap.to(obj, {
        v: end,
        duration: 2,
        ease: "power2.out",
        scrollTrigger: once(el),
        onUpdate: () => {
          el.textContent = obj.v.toFixed(dec);
        },
      });
    });

    gsap.utils.toArray("[data-speed]").forEach((el) => {
      gsap.to(el, {
        yPercent: -100 * Number(el.dataset.speed),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
      });
    });

    // Each section tilts up out of the 3D scene as it scrolls in.
    // scrub: 1 lets it trail the scroll slightly, so it glides.
    gsap.utils.toArray("[data-tilt-in]").forEach((el) => {
      gsap.fromTo(
        el,
        {
          rotateX: small ? 8 : 14,
          z: small ? -120 : -260,
          opacity: small ? 0.5 : 0.25,
          transformPerspective: 1400,
          transformOrigin: "50% 0%",
        },
        {
          rotateX: 0,
          z: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: small ? "top 60%" : "top 40%", scrub: 1 },
        }
      );
    });
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => ctx.revert();
}
