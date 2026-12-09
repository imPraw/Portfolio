import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { person } from "@/lib/content";
import "./eclipse-hero.css";

export function EclipseHero() {
  return (
    <section className="eclipse-sequence" id="top" aria-labelledby="hero-title">
      <div className="eclipse-stage">
        <div className="eclipse-frame">
          <div className="eclipse-landscape" aria-hidden="true">
            <Image src="/media/eclipse-skyline.webp" alt="" fill sizes="(max-width: 640px) 800px, 100vw" loading="eager" />
            <div className="eclipse-light" />
          </div>
          <div className="eclipse-contrast" aria-hidden="true" />
          <div className="eclipse-type shell">
            <h1 id="hero-title"><span className="sr-only">Pratyush Halwai, also known as </span>Praw<span className="eclipse-period">.</span></h1>
          </div>
          <div className="eclipse-figure">
            <Image src="/media/praw-foreground.webp" alt="Pratyush Halwai in front of an eclipse-lit skyline" width={685} height={941} sizes="(max-width: 640px) 78vw, (max-width: 1000px) 54vw, 530px" fetchPriority="high" loading="eager" />
          </div>
          <div className="eclipse-floor" aria-hidden="true" />
          <div className="eclipse-content shell">
            <div className="eclipse-intro">
              <p className="eclipse-byline">Pratyush Halwai</p>
              <p className="eclipse-bio">I’m a computer science student building tools for everyday tasks, from sorting an inbox to playing a favorite track.</p>
              <div className="eclipse-actions">
                <a className="button" href="#work">Explore my work <ArrowDownRight size={17} aria-hidden="true" /></a>
                <a className="eclipse-github" href={person.github}><FaGithub size={17} aria-hidden="true" /> GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
              </div>
            </div>
            <span className="eclipse-location"><MapPin size={14} aria-hidden="true" /> Kathmandu, Nepal</span>
          </div>
        </div>
      </div>
    </section>
  );
}
