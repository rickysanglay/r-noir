import { ArrowUpRight, Braces, Database, Workflow } from "lucide-react";
import { capabilities, focusAreas, profile } from "../content/portfolio";
import { DeveloperTerminal, Wordmark } from "./masthead";

const focusIcons = [Braces, Workflow, Database];

export function Focus() {
  return (
    <section className="focus-band" aria-labelledby="focus-title">
      <div className="shell focus-grid">
        <div className="focus-copy">
          <h2 id="focus-title" className="mono accent">Engineering focus</h2>
          <ul>
            {focusAreas.map(({ title, description }, index) => {
              const Icon = focusIcons[index];
              return <li key={title}><Icon size={21} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></li>;
            })}
          </ul>
        </div>
        <DeveloperTerminal />
      </div>
    </section>
  );
}

export function Capabilities() {
  return (
    <section id="stack" className="section shell split-section" aria-labelledby="stack-title">
      <h2 className="section-title" id="stack-title">ENGINEERED<br /> WITH INTENT<span>.</span></h2>
      <div className="capability-list">
        {capabilities.map(({ title, items }) => (
          <div key={title}>
            <h3 className="mono">{title}</h3>
            <ul className="tags mono">{items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="section shell split-section about" aria-labelledby="about-title">
      <h2 className="section-title" id="about-title">NOT FINISHED<span>.</span><br /> NEVER STATIC<span>.</span></h2>
      <div><p className="mono accent">{profile.name}</p><p>{profile.about}</p></div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="connect" aria-labelledby="connect-title">
        <div className="shell contact-inner">
          <div><h2 className="section-title" id="connect-title">INITIATE CONNECTION<span>.</span></h2><p>Find me on GitHub as {profile.handle}.</p></div>
          <a className="button button-accent" href={profile.github}>Connect on GitHub <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      </section>
  );
}

export function Footer() {
  return (
    <footer className="shell site-footer">
        <a className="logo-link" href="#top" aria-label="R slash slash, back to top"><Wordmark /></a>
        <p>{profile.name}</p>
        <a href={profile.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
      </footer>
  );
}
