import { gsap, ScrollTrigger, prefersReducedMotion } from "./scroll.js";

/*
 * Declarative scroll reveals. Mark elements in JSX with:
 *   data-split          words (built by <Split>) flip up in 3D
 *   data-reveal         element rises out of depth
 *   data-stagger        children fly in from depth, one after another
 *   data-side="left|right"  swings in on a hinge from that side
 *   data-count="9.33"   number counts up (data-decimals="2")
 *   data-speed="0.3"    scrubbed parallax
 *   data-tilt-in        whole block tilts up from the floor as it enters
 */
export function initReveals(root) {
  if (prefersReducedMotion()) {
    root.querySelectorAll("[data-count]").forEach((el) => {
      el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.decimals || 0));
    });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const once = (trigger, start = "top 88%") => ({ trigger, start, once: true });

    gsap.utils.toArray("[data-split]").forEach((el) => {
      gsap.from(el.querySelectorAll(".wi"), {
        yPercent: 115,
        rotateX: -95,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.045,
        scrollTrigger: once(el),
      });
    });

    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 80,
        z: -240,
        rotateX: 28,
        opacity: 0,
        transformPerspective: 1100,
        duration: 1.3,
        delay: Number(el.dataset.delay || 0),
        ease: "expo.out",
        scrollTrigger: once(el, "top 92%"),
      });
    });

    gsap.utils.toArray("[data-stagger]").forEach((group) => {
      gsap.from(group.children, {
        y: 120,
        z: -420,
        rotateX: 22,
        rotateY: (i) => (i % 2 ? 22 : -22),
        opacity: 0,
        transformPerspective: 1200,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: once(group, "top 85%"),
      });
    });

    gsap.utils.toArray("[data-side]").forEach((el) => {
      const dir = el.dataset.side === "left" ? -1 : 1;
      gsap.from(el, {
        x: 140 * dir,
        z: -300,
        rotateY: -55 * dir,
        opacity: 0,
        transformPerspective: 1200,
        transformOrigin: dir < 0 ? "100% 50%" : "0% 50%",
        duration: 1.5,
        ease: "expo.out",
        scrollTrigger: once(el, "top 85%"),
      });
    });

    gsap.utils.toArray("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const dec = Number(el.dataset.decimals || 0);
      const obj = { v: 0 };
      el.textContent = (0).toFixed(dec);
      gsap.to(obj, {
        v: end,
        duration: 2.2,
        ease: "power3.out",
        scrollTrigger: once(el, "top 92%"),
        onUpdate: () => {
          el.textContent = obj.v.toFixed(dec);
        },
      });
    });

    gsap.utils.toArray("[data-speed]").forEach((el) => {
      gsap.to(el, {
        yPercent: -100 * Number(el.dataset.speed),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    gsap.utils.toArray("[data-tilt-in]").forEach((el) => {
      gsap.fromTo(
        el,
        { rotateX: 14, z: -260, opacity: 0.15, transformPerspective: 1400, transformOrigin: "50% 0%" },
        {
          rotateX: 0,
          z: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: 0.6 },
        }
      );
    });
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => ctx.revert();
}
