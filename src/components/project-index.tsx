import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "../content/portfolio";

function ProjectEntry({ project }: { project: Project }) {
  return (
    <article className="project-entry" data-status={project.status} id={project.slug} aria-labelledby={`${project.slug}-title`}>
      <div className="project-meta mono">
        <span className="accent">{project.number}</span>
        <span>{project.category}</span>
        <span className="project-status" data-status={project.status}>{project.status}</span>
      </div>
      <div className="project-content">
        <h3 id={`${project.slug}-title`}>{project.title}</h3>
        <p>{project.summary}</p>
        {project.details.map(({ heading, text }) => (
          <div key={heading}>
            <h4>{heading}</h4>
            <p>{text}</p>
          </div>
        ))}
        {project.technologies && (
          <>
            <h4>Technologies</h4>
            <ul className="tags mono" aria-label="Technologies">
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </>
        )}
        {project.links && (
          <ul className="evidence">
            {project.links.map(({ label, href }) => (
              <li key={href}><a href={href}>{label} <ArrowUpRight size={15} aria-hidden="true" /></a></li>
            ))}
          </ul>
        )}
      </div>
      <figure className="project-figure">
        <Image src={project.artwork.src} width={420} height={230} alt={project.artwork.alt} />
        <figcaption className="mono"><span>{project.artwork.caption}</span><span aria-hidden="true">{project.number}</span></figcaption>
      </figure>
    </article>
  );
}

export function ProjectIndex() {
  return (
    <section className="section shell" id="index" aria-labelledby="index-title">
      <h2 className="section-title" id="index-title">PROJECT INDEX<span>.</span></h2>
      <div className="project-list">
        {projects.map((project) => <ProjectEntry key={project.slug} project={project} />)}
      </div>
    </section>
  );
}
