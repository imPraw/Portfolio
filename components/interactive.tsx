"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { MotionSwitch } from "./motion-loader";
import { BriefcaseBusiness, Check, Copy, Layers, Mail, Moon, Search, Sun, UserRound, X } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { archiveDescriptions, person, projects, sections, skillGroups } from "@/lib/content";
import type { Repo } from "@/lib/github";
import "./interactive.css";

const recipient = encodeURIComponent(person.email);
const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}`;
const gmailLink = { href: gmailComposeUrl, target: "_blank", rel: "noopener noreferrer" };

function openGmailApp(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const { userAgent, platform, maxTouchPoints } = navigator;
  if (/Android/.test(userAgent) && /(?:Chrome|Chromium)\//.test(userAgent)) {
    event.preventDefault();
    const fallback = encodeURIComponent(gmailComposeUrl);
    window.location.assign(`intent:${recipient}#Intent;scheme=mailto;action=android.intent.action.SENDTO;package=com.google.android.gm;S.browser_fallback_url=${fallback};end`);
    return;
  }

  const isAppleMobile = /iPhone|iPad|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
  if (!isAppleMobile) return;

  event.preventDefault();
  // Cancel the web fallback when handing off to the Gmail app hides the page.
  const listeners = new AbortController();
  const timer = window.setTimeout(() => {
    cancelFallback();
    if (!document.hidden) window.location.assign(gmailComposeUrl);
  }, 1800);
  function cancelFallback() {
    window.clearTimeout(timer);
    listeners.abort();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelFallback();
  }, { signal: listeners.signal });
  window.addEventListener("pagehide", cancelFallback, { signal: listeners.signal });
  window.location.assign(`googlegmail:///co?to=${recipient}`);
}

export function EmailLink() {
  return <a className="email-address" {...gmailLink} onClick={openGmailApp} aria-label={`Compose in Gmail to ${person.email}`}>{person.email}</a>;
}

const commands = [
  ...sections.map((section) => ({ name: section.label, href: `#${section.id}` })),
  ...projects.map((project) => ({ name: project.name, href: `#${project.id}` })),
  { name: "GitHub profile", href: person.github },
  { name: "Email Praw", href: gmailComposeUrl },
];
const primaryLinks = [
  { href: "#work", label: "Work", icon: BriefcaseBusiness },
  { href: "#stack", label: "Stack", icon: Layers },
  { href: "#about", label: "About", icon: UserRound },
  { href: "#contact", label: "Contact", icon: Mail },
];

export function Controls() {
  const [light, setLight] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [section, setSection] = useState("");
  const [modifier, setModifier] = useState("Ctrl");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const commandList = commands.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));

  function openPalette() {
    if (!dialog.current || dialog.current.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    dialog.current.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
    if (/Mac|iPhone|iPad|iPod/.test(navigator.platform)) setModifier("⌘");
    const chapters = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    function observeSections() {
      // About and Contact share the same row on desktop.
      const marker = window.innerHeight * .42;
      let current = "";
      for (const chapter of chapters) {
        const bounds = chapter.getBoundingClientRect();
        if (bounds.top > marker || bounds.bottom < marker) continue;
        current = "#" + chapter.id;
        if (chapter.id !== "about" || location.hash !== "#contact") break;
      }
      if (current) setSection(current);
    }
    observeSections();
    window.addEventListener("scroll", observeSections, { passive: true });
    window.addEventListener("resize", observeSections);
    window.addEventListener("hashchange", observeSections);
    function shortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("scroll", observeSections);
      window.removeEventListener("hashchange", observeSections);
      window.removeEventListener("resize", observeSections);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);

  function toggleTheme() {
    const next = !light;
    document.documentElement.dataset.theme = next ? "light" : "dark";
    setLight(next);
    try { localStorage.setItem("praw-theme", next ? "light" : "dark"); } catch {}
  }

  function onKeyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (!commandList.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next = (active + delta + commandList.length) % commandList.length;
      setActive(next);
      document.getElementById(`command-${next}`)?.scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      document.getElementById(`command-${active}`)?.click();
    }
  }

  return (
    <>
      <header className="site-header">
        <nav className="nav-shell" aria-label="Main navigation">
          <a className="wordmark" href="#top" aria-label="Praw, home">praw<span>.</span></a>
          <div className="nav-links">
            {primaryLinks.map(({ href, label, icon: Icon }) => (
              <a key={href} href={href} aria-current={section === href ? "location" : undefined} aria-label={label} title={label}><Icon size={18} aria-hidden="true" /><span>{label}</span></a>
            ))}
          </div>
          <div className="nav-actions">
            <button className="icon-button palette-trigger" type="button" onClick={openPalette} aria-label="Open command palette" aria-keyshortcuts="Control+k Meta+k" title="Command palette">
              <Search size={17} /><kbd aria-hidden="true">{modifier} K</kbd>
            </button>
            <MotionSwitch />
            <button className="icon-button" type="button" aria-pressed={light} aria-label="Light theme" title="Toggle light theme" onClick={toggleTheme}>
              <Sun className="sun-icon" size={18} /><Moon className="moon-icon" size={18} />
            </button>
          </div>
        </nav>
      </header>
      <dialog ref={dialog} className="palette" aria-labelledby="palette-title" onClose={() => opener.current?.focus({ preventScroll: true })} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="palette-inner">
          <h2 id="palette-title" className="sr-only">Command palette</h2>
          <div className="palette-input">
            <Search size={19} aria-hidden="true" />
            <input ref={input} role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="command-results" aria-activedescendant={commandList.length ? `command-${active}` : undefined} aria-label="Search destinations" placeholder="Go to a section or project…" value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} onKeyDown={onKeyboard} />
            <button className="icon-button" aria-label="Close command palette" onClick={() => dialog.current?.close()}><X size={18} /></button>
          </div>
          <ul id="command-results" role="listbox" aria-label="Destinations" className="palette-results">
            {commandList.map((command, index) => (
              <li key={command.href} role="presentation">
                <a id={`command-${index}`} role="option" aria-selected={active === index} tabIndex={-1} onPointerMove={() => setActive(index)} className={index === active ? "active" : ""} href={command.href} {...(command.href === gmailComposeUrl ? gmailLink : {})} onClick={(event) => {
                  if (!command.href.startsWith("#")) {
                    dialog.current?.close();
                    if (command.href === gmailComposeUrl) openGmailApp(event);
                    return;
                  }
                  opener.current = null;
                  dialog.current?.close();
                  const target = document.getElementById(command.href.slice(1));
                  if (target) {
                    target.tabIndex = -1;
                    target.focus({ preventScroll: true });
                  }
                }}>{command.href === person.github && <FaGithub size={16} aria-hidden="true" />}{command.name}</a>
              </li>
            ))}
          </ul>
          {commandList.length === 0 && <p className="palette-empty" role="status">No matching destinations.</p>}
          <div className="palette-hint"><span>↑ ↓ Navigate</span><span>Enter to open</span><span>Esc to close</span></div>
        </div>
      </dialog>
    </>
  );
}

export function SkillExplorer() {
  const [selected, setSelected] = useState(0);
  const group = skillGroups[selected];
  return (
    <div className="skill-explorer">
      <div className="skill-tabs" role="tablist" aria-label="Skill categories">
        <div className="orbits" data-scene="orbits" aria-hidden="true" />
        {skillGroups.map(({ name }, index) => (
          <button key={name} id={`skill-${index}`} role="tab" type="button" aria-selected={selected === index} aria-controls="skill-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={(event) => {
            const columns = window.getComputedStyle(event.currentTarget.parentElement!).gridTemplateColumns;
            const stride = columns === "none" ? 1 : columns.split(" ").length;
            const total = skillGroups.length;
            const next = { ArrowDown: (index + stride) % total, ArrowUp: (index + total - stride) % total, ArrowRight: (index + 1) % total, ArrowLeft: (index + total - 1) % total, Home: 0, End: total - 1 }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            setSelected(next);
            document.getElementById(`skill-${next}`)?.focus();
          }}>
            <span className="tool" aria-hidden="true" data-scene={["code", "cube", "planet", "torus"][index]} />
            <span className="tool-label">{name}</span>
          </button>
        ))}
      </div>
      <div id="skill-panel" className="skill-panel" role="tabpanel" aria-labelledby={`skill-${selected}`} tabIndex={0}>
        <div key={selected} className="skill-info">
          <p className="muted">{group.intro}</p>
          <ul className="skill-chips">{group.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          <a className="text-link" href={`${person.github}/${group.repo}`}><FaGithub size={16} aria-hidden="true" /> See it in code</a>
        </div>
      </div>
    </div>
  );
}

export function RepositoryArchive({ repos }: { repos: Repo[] }) {
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [topic, setTopic] = useState("");
  const searchField = useRef<HTMLInputElement>(null);
  const languages = [...new Set(repos.flatMap((repo) => repo.language ?? []))].sort();
  const topics = [...new Set(repos.flatMap((repo) => repo.topics))].sort();
  const filtered = repos.filter((repo) =>
    (!language || repo.language === language) &&
    (!topic || repo.topics.includes(topic)) &&
    [repo.name, archiveDescriptions[repo.name], repo.description, repo.language, ...repo.topics]
      .some((value) => value?.toLowerCase().includes(search.trim().toLowerCase())),
  ).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <>
      <div className="archive-controls">
        <label className="archive-search"><Search size={18} aria-hidden="true" /><input ref={searchField} type="search" aria-label="Search repositories" placeholder="Search repositories" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select aria-label="Filter by language" value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="">All languages</option>
          {languages.map((name) => <option key={name}>{name}</option>)}
        </select>
        {topics.length > 0 && <select aria-label="Filter by topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option value="">All topics</option>
          {topics.map((name) => <option key={name}>{name}</option>)}
        </select>}
      </div>
      <div className="archive-summary">
        <p className="archive-count" role="status">{filtered.length} {filtered.length === 1 ? "repository" : "repositories"}</p>
        {(search || language || topic) && <button type="button" className="archive-reset" onClick={() => {
          setSearch("");
          setLanguage("");
          setTopic("");
          searchField.current?.focus();
        }}>Clear filters</button>}
      </div>
      <ul className="archive-grid">
        {filtered.map((repo) => (
          <li key={repo.name}>
            <a href={repo.url} className="archive-card">
              <div><FaGithub size={17} aria-hidden="true" /><h3>{repo.name}</h3></div>
              <p>{archiveDescriptions[repo.name] ?? repo.description ?? "Public GitHub repository."}</p>
              {repo.language && <span>{repo.language}</span>}
            </a>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="muted">No repositories match your search.</p>}
    </>
  );
}

export function CopyEmail() {
  const [message, setMessage] = useState("");
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      setMessage("Email copied");
    } catch {
      setMessage("Copy unavailable. Select the email address to copy it.");
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 4500);
  }

  return (
    <div className="copy-wrap">
      <button className="icon-button copy" type="button" title="Copy email" aria-label="Copy email" onClick={copy}>{message === "Email copied" ? <Check size={16} /> : <Copy size={16} />}</button>
      <span className="copy-status" role="status">{message}</span>
    </div>
  );
}
