"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { person, projects } from "@/lib/content";
import { CopyEmail, EmailLink } from "./interactive";

// Hash destinations also work from the palette, browser history and direct links.
export function DetailDialog({ id, children, wide }: { id: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = ref.current!;
    function sync() {
      if (location.hash === "#" + id) {
        if (!panel.open) panel.showModal();
        panel.scrollTop = 0;
      } else if (panel.open) {
        panel.close();
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [id]);

  return (
    <dialog
      className={wide ? "detail wide" : "detail"}
      ref={ref}
      id={id}
      aria-labelledby={id + "-title"}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
      onClose={() => {
        if (location.hash === "#" + id)
          history.replaceState(history.state, "", location.pathname + location.search);
      }}
    >
      <div className="detail-inner">
        <div className="close-bar">
          <button
            className="icon-button close"
            type="button"
            aria-label="Close details"
            onClick={() => ref.current?.close()}
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const deck = [...projects].sort((a, b) => {
  const order = ["agent", "glass", "insurance", "chess"];
  return order.indexOf(a.id) - order.indexOf(b.id);
});
export function ProjectDeck() {
  const [first, setFirst] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const advance = (step: number) => setFirst((old) => (old + step + deck.length) % deck.length);
  return (
    <>
      <div className="chapter-heading">
        <h2 id="work-title" data-reveal>
          Work
        </h2>
        <a href="#more" className="text-link archive-jump">
          Repository archive <ArrowUpRight size={16} />
        </a>
      </div>
      <div
        role="region"
        aria-label="Featured projects"
        aria-roledescription="carousel"
        className="deck"
        onTouchStart={({ touches }) => {
          touch.current = { x: touches[0].clientX, y: touches[0].clientY };
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.4)) advance(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="cards" aria-live="polite">
          {[0, 1, 2].map((position) => {
            const project = deck[(first + position) % deck.length];
            return (
              <a key={position} className="project-card" href={"#" + project.id} aria-haspopup="dialog">
                <span className="lights" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="model" data-scene={project.id} aria-hidden="true" />
                <span className="project-caption">
                  <span>
                    <small>{project.discipline}</small>
                    {project.name}
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
        <div className="deck-controls">
          <button className="circle" type="button" aria-label="Previous project" onClick={() => advance(-1)}>
            <ArrowLeft size={18} />
          </button>
          <span>
            {String(first + 1).padStart(2, "0")} <span>/ {String(deck.length).padStart(2, "0")}</span>
          </span>
          <button className="circle" type="button" aria-label="Next project" onClick={() => advance(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </>
  );
}

export function ContactForm() {
  return (
    <>
      <form
        className="composer"
        action="https://mail.google.com/mail/"
        method="get"
        target="_blank"
        rel="noopener noreferrer"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const query = new URLSearchParams({
            view: "cm",
            fs: "1",
            to: person.email,
            su: "Portfolio enquiry from " + fields.get("name"),
            body: `${fields.get("message")}\n\n${fields.get("name")}\n${fields.get("email")}`,
          });
          window.open("https://mail.google.com/mail/?" + query, "_blank", "noopener,noreferrer");
        }}
      >
        <label>
          Name
          <input autoComplete="name" required name="name" maxLength={80} />
        </label>
        <label>
          Email
          <input autoComplete="email" required name="email" type="email" maxLength={150} />
        </label>
        <label>
          Message
          <textarea required name="message" rows={3} maxLength={1200} />
        </label>
        <button type="submit" className="button primary">
          Open in Gmail <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </form>
      <div className="contact-actions">
        <EmailLink />
        <CopyEmail />
      </div>
    </>
  );
}
