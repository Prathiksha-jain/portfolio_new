import { useRef, useState } from "react";
import Split from "../components/Split.jsx";
import { useTilt } from "../lib/useTilt.js";
import { personal } from "../data/content.js";

const LINKS = [
  { label: "Email", value: personal.email, href: "#contact-form" },
  { label: "LinkedIn", value: "Connect with me", href: personal.linkedin },
  { label: "GitHub", value: "See my code", href: personal.github },
  { label: "YouTube", value: "Watch tutorials", href: personal.youtube },
];

function errorFrom(result) {
  if (result.error) return result.error;
  if (Array.isArray(result.errors)) {
    return result.errors.map((e) => e.message).filter(Boolean).join(", ") || "Message could not be sent";
  }
  return "Message could not be sent";
}

export default function Contact() {
  const formCard = useRef(null);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  useTilt(formCard, 5);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || "").trim(),
    };

    if (payload.website) {
      form.reset();
      setStatus("Message sent");
      return;
    }

    setSending(true);
    setStatus("Sending…");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errorFrom(result));
      form.reset();
      setStatus("Message sent — I'll get back to you soon ✦");
    } catch (err) {
      setStatus(err.message || "Message could not be sent");
    } finally {
      setSending(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setStatus("Email copied to clipboard");
    } catch {
      setStatus(personal.email);
    }
  };

  return (
    <section id="contact" className="section contact" data-scene>
      <div className="sec-inner" data-tilt-in>
        <div className="sec-head sec-head--center">
          <span className="sec-num" data-speed="0.25">05</span>
          <p className="eyebrow" data-reveal>Let's connect</p>
          <Split as="h2" text="Let's build something." className="sec-title sec-title--xl" data-split />
          <p className="sec-sub" data-reveal>
            Open to opportunities in applied AI and full-stack development. Have a project, an idea,
            or just something interesting to discuss?
          </p>
        </div>

        <div className="contact__grid">
          <ul className="contact__links" data-stagger>
            {LINKS.map((l, i) => (
              <li key={l.label}>
                <a
                  className="glass clink"
                  href={l.href}
                  {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <span className="clink__num">0{i + 1}</span>
                  <span className="clink__body">
                    <small>{l.label}</small>
                    <strong>{l.value}</strong>
                  </span>
                  <span className="clink__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div data-reveal>
            <form id="contact-form" className="glass cform" ref={formCard} onSubmit={handleSubmit}>
              <label>
                <span>Name</span>
                <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              </label>
              <label>
                <span>Message</span>
                <textarea name="message" rows="4" placeholder="Tell me about it" required />
              </label>
              <input
                className="cform__honey"
                name="website"
                type="text"
                tabIndex="-1"
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="cform__actions">
                <button type="submit" className="btn btn--primary" disabled={sending}>
                  {sending ? "Sending…" : "Send message"} <span aria-hidden="true">↗</span>
                </button>
                <button type="button" className="btn btn--ghost" onClick={copyEmail}>
                  Copy email
                </button>
              </div>
              <p className="cform__status" role="status">
                {status}
              </p>
              <div className="holo__glare" />
            </form>
          </div>
        </div>
      </div>

      <footer className="footer">
        <span>© {new Date().getFullYear()} {personal.name}</span>
        <a href="#home">Back to top ↑</a>
        <span>Built with React · Three.js · GSAP</span>
      </footer>
    </section>
  );
}
