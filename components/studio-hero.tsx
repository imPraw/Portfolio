import Image from "next/image";
import { ArrowDown, ArrowUpRight, Play, Repeat, Shuffle, SkipBack, SkipForward } from "lucide-react";
import "./studio-hero.css";

export function StudioHero() {
  return (
    <section className="studio-sequence" id="top" aria-labelledby="hero-title">
      <div className="studio-stage">
        <div className="studio-frame shell">
          <div className="studio-copy">
            <h1 id="hero-title">Pratyush <br />Halwai<span>.</span></h1>
            <p>Computer science student building practical automation and thoughtful web interfaces.</p>
            <div className="studio-actions">
              <a className="button primary" href="#work">View work <ArrowDown size={16} aria-hidden="true" /></a>
              <a className="button secondary" href="#contact">Contact <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="studio-product">
            <div className="studio-shadow" aria-hidden="true" />
            <div className="studio-camera" aria-hidden="true">
              <div className="studio-poster"><Image src="/media/studio-poster.webp" alt="" fill sizes="430px" /></div>
              <div className="studio-device">
                <div className="studio-side" /><div className="studio-base" />
                <div className="studio-face">
                  <span className="studio-brand">Glasswave</span>
                  <div className="studio-disc"><Image src="/media/glasswave-album.webp" alt="" width={200} height={200} preload /></div>
                  <div className="studio-track">Duvet <span>Boa</span></div>
                  <div className="studio-controls">
                    <div className="studio-progress" />
                    <div className="studio-buttons"><Shuffle /><SkipBack /><Play /><SkipForward /><Repeat /></div>
                  </div>
                </div>
              </div>
            </div>
            <figcaption><a href="#glass">Glasswave · Browser audio player <ArrowUpRight size={14} aria-hidden="true" /></a></figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
