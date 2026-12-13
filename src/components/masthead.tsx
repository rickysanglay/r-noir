import Image from "next/image";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { profile, projects } from "../content/portfolio";

export function Wordmark() {
  return <span className="wordmark">R<span>{"//"}</span></span>;
}

export function Masthead() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="shell header-inner">
          <a className="logo-link" href="#top" aria-label="R slash slash home"><Wordmark /></a>
          <nav aria-label="Primary">
            <a href="#index">Index</a>
            <a href="#stack">Stack</a>
            <a href="#about">About</a>
            <a className="accent" href="#connect">Connect <ArrowUpRight size={14} aria-hidden="true" /></a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Hero() {
  return (
    <section className="hero shell" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow mono"><span className="signal" aria-hidden="true" /> Developer portfolio</p>
        <h1 id="hero-title"><span>THINK.</span>{" "}<span>BUILD.</span>{" "}<span className="accent">BREAK.</span>{" "}<span>EVOLVE.</span></h1>
        <p className="hero-role"><strong>{profile.name}</strong><span>{profile.role}</span></p>
        <p className="hero-summary">{profile.focus}.</p>
        <div className="actions">
          <a className="button button-accent" href="#index">Explore the index <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="button button-outline" href={profile.github}>GitHub <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero-side">
        <div className="archive-graphic" aria-hidden="true">
          <span className="graphic-label"><Wordmark /></span>
          <Image src="/media/archive.svg" fill sizes="(max-width: 700px) 90vw, 43vw" loading="eager" alt="" />
        </div>
        <aside className="register" aria-labelledby="register-title">
          <h2 className="mono panel-title" id="register-title"><span>Project register</span><span aria-hidden="true">[ {String(projects.length).padStart(2, "0")} ]</span></h2>
          <ol>
            {projects.map((project) => (
              <li key={project.slug}>
                <a href={`#${project.slug}`}>
                  <span className="mono row-number">{project.number}</span>
                  <span className="register-entry"><strong>{project.title}</strong><span className="project-status mono" data-status={project.status}>{project.status}</span></span>
                  <ArrowDownRight size={22} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}

export function DeveloperTerminal() {
  return (
    <aside className="terminal" aria-labelledby="terminal-title">
      <h2 id="terminal-title" className="panel-title mono"><span><span className="signal" aria-hidden="true" /> Developer profile</span><span aria-hidden="true">[ // ]</span></h2>
      <dl className="mono">
        <div><dt>whoami</dt><dd>{profile.name}</dd></div>
        <div><dt>focus</dt><dd>{profile.focus}</dd></div>
        <div><dt>github</dt><dd><a href={profile.github}>{profile.handle}</a><span className="terminal-cursor" aria-hidden="true" /></dd></div>
      </dl>
    </aside>
  );
}
