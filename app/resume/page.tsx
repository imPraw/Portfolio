import type { Metadata } from "next";
import Link from "next/link";
import { education, experience, person, projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Résumé | Pratyush Halwai",
  description: person.description,
  alternates: { canonical: "/resume" },
};

export default function Resume() {
  return (
    <main className="shell resume">
      <Link className="text-link resume-back" href="/">← Portfolio</Link>
      <header>
        <h1>{person.name}</h1>
        <p>{person.description}</p>
        <p>Kathmandu, Nepal · <a href={`mailto:${person.email}`}>{person.email}</a></p>
        <p><a href={person.github}>GitHub</a> · <a href={person.linkedin}>LinkedIn</a></p>
      </header>
      <section aria-labelledby="resume-experience">
        <h2 id="resume-experience">Experience</h2>
        {experience.map(item => <div key={item.name}><h3>{item.role} · {item.name}</h3><p>{item.date}</p><p>{item.description}</p></div>)}
      </section>
      <section aria-labelledby="resume-projects">
        <h2 id="resume-projects">Selected projects</h2>
        {projects.map(project => <div key={project.id}><h3><a href={`${person.github}/${project.repo}`}>{project.name}</a></h3><p>{project.solution}</p></div>)}
      </section>
      <section aria-labelledby="resume-education">
        <h2 id="resume-education">Education</h2>
        {education.map(item => <div key={item.name}><h3>{item.role} · {item.name}</h3><p>{item.date}</p></div>)}
      </section>
    </main>
  );
}
