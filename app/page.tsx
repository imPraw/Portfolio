import { ArrowUp, ArrowUpRight, GraduationCap, BriefcaseBusiness, Star, Globe, Terminal } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import { EclipseHero } from "@/components/eclipse-hero";
import { Activity } from "@/components/activity";
import { ProjectArt } from "@/components/project-art";
import { Controls, RepositoryArchive, SkillExplorer } from "@/components/interactive";
import { ContactForm, DetailDialog, ProjectDeck } from "@/components/showcase";
import { MotionLoader } from "@/components/motion-loader";
import { education, experience, person, projects } from "@/lib/content";
import { getGitHubData } from "@/lib/github";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 86400;

function BackgroundSection({ id, title, entries }: { id: string; title: string; entries: typeof experience }) {
  return (
    <DetailDialog id={id}>
      <h2 id={`${id}-title`}>{title}</h2>
      {entries.map((item) => (
        <div className="timeline" key={item.name}>
          <span className="label">{item.date}</span>
          <h3>{item.name}</h3><p>{item.role}</p><p className="muted">{item.description}</p>
        </div>
      ))}
    </DetailDialog>
  );
}

export default async function Home() {
  const data = await getGitHubData();
  const selected = new Set<string>(projects.map((project) => project.repo));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    alternateName: person.brand,
    url: getSiteUrl().href,
    image: new URL("/media/portrait.webp", getSiteUrl()).href,
    description: person.description,
    sameAs: [person.github, person.linkedin, person.instagram],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Controls />
      <MotionLoader />
      <main id="main">
        <EclipseHero />
        <div className="universe">
          <section className="work shell chapter" id="work" aria-labelledby="work-title">
            <div className="terrain" data-scene="terrain" aria-hidden="true" />
            <ProjectDeck />
          </section>
          <section className="stack shell chapter" id="stack" aria-labelledby="stack-title">
            <h2 id="stack-title" data-reveal>Stack</h2>
            <SkillExplorer />
          </section>
          <div className="connection shell chapter">
            <section className="about" id="about" aria-labelledby="about-title">
              <h2 id="about-title" data-reveal>About</h2>
              <p className="about-story">I’m Pratyush, a computer science student in Kathmandu.</p>
              <p className="muted">I like finding the parts of a task I keep repeating and building tools to make them simpler. Lately I’ve been working with Python, C# and browser interfaces.</p>
              <div className="about-links">
                <a href="#education"><GraduationCap /> Education <ArrowUpRight /></a>
                <a href="#experience"><BriefcaseBusiness /> Experience <ArrowUpRight /></a>
                <a href="#activity"><FaGithub /> GitHub activity <ArrowUpRight /></a>
              </div>
            </section>
            <div className="globe" data-scene="network" aria-hidden="true" />
            <section className="contact" id="contact" aria-labelledby="contact-title">
              <h2 id="contact-title" data-reveal>Contact</h2>
              <ContactForm />
            </section>
          </div>
        </div>
      </main>
      <footer className="shell site-footer">
        <a href="#top" className="wordmark" aria-label="Praw, back to top">praw<span>.</span></a>
        <div className="socials">
          <a href={person.github}><FaGithub aria-hidden="true" /> GitHub</a>
          <a href={person.linkedin}><FaLinkedin aria-hidden="true" /> LinkedIn</a>
          <a href={person.instagram}><FaInstagram aria-hidden="true" /> Instagram</a>
        </div>
        <a className="text-link" href="#top">Back to top <ArrowUp size={15} /></a>
      </footer>

      {projects.map((project) => {
        const repo = data.repos.find(({ name }) => name === project.repo);
        const url = repo?.url ?? `${person.github}/${project.repo}`;
        return (
          <DetailDialog id={project.id} key={project.id} wide>
            <article className="project">
              <div className="project-detail">
                <p className="label">{project.discipline}</p>
                <h2 id={`${project.id}-title`}>{project.name}</h2>
                <p className="muted">{project.problem}</p>
                <p className="muted">{project.solution}</p>
                <ul className="chips" aria-label="Technologies">{project.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                <div className="project-actions">
                  {project.demoUrl && <a className="button primary" href={project.demoUrl}><Globe size={16} /> Live demo</a>}
                  <a className="button primary" href={url}><FaGithub size={16} aria-hidden="true" /> View repository</a>
                  {!!repo?.stars && <span className="repo-stat"><Star size={14} /> {repo.stars} {repo.stars === 1 ? "star" : "stars"}</span>}
                </div>
                <details className="source">
                  <summary><Terminal size={15} /> View source excerpt</summary>
                  <p className="source-path">{project.file}</p>
                  <pre tabIndex={0} aria-label="Source code"><code>{project.snippet}</code></pre>
                </details>
              </div>
              <ProjectArt project={project} />
            </article>
          </DetailDialog>
        );
      })}
      <DetailDialog id="activity" wide><Activity data={data} /></DetailDialog>
      <BackgroundSection id="experience" title="Experience" entries={experience} />
      <BackgroundSection id="education" title="Education" entries={education} />
      <DetailDialog id="more" wide>
        <h2 id="more-title">Repository archive</h2>
        <RepositoryArchive repos={data.repos.filter(({ name }) => !selected.has(name))} />
      </DetailDialog>
    </>
  );
}
