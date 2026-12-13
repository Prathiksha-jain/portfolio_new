import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Loader from "./components/Loader.jsx";
import Cursor from "./components/Cursor.jsx";
import Nav from "./components/Nav.jsx";
import ResumeButton from "./components/ResumeButton.jsx";
import Hero from "./sections/Hero.jsx";
import About from "./sections/About.jsx";
import Marquee from "./sections/Marquee.jsx";
import Skills from "./sections/Skills.jsx";
import Projects from "./sections/Projects.jsx";
import Experience from "./sections/Experience.jsx";
import Contact from "./sections/Contact.jsx";
import { initScroll, startScroll, stopScroll } from "./lib/scroll.js";
import { initReveals } from "./lib/reveals.js";

const World = lazy(() => import("./three/World.jsx"));

export default function App() {
  const main = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const stop = initScroll();
    stopScroll();
    const revert = initReveals(main.current);
    return () => {
      revert();
      stop();
    };
  }, []);

  const handleLoaded = useCallback(() => {
    setReady(true);
    startScroll();
    document.documentElement.classList.add("is-ready");
  }, []);

  return (
    <>
      <Loader onDone={handleLoaded} />
      <Suspense fallback={null}>
        <World />
      </Suspense>
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Nav ready={ready} />
      <ResumeButton />
      <main ref={main}>
        <Hero ready={ready} />
        <About />
        <Marquee />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
