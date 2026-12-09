import { useEffect } from "react";
import PortfolioTerminal from "../components/PortfolioTerminal.jsx";
import { projectNames, projects, projectsIntro } from "../lib/projects-data.js";
import "./ProjectsPage.css";

export default function ProjectsPage() {
  useEffect(() => {
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.content;
    const previousTitle = document.title;
    document.title = `${projectsIntro.title} | Reggie Portfolio`;
    if (description) description.content = projectsIntro.description;

    return () => {
      document.title = previousTitle;
      if (description) description.content = previousDescription;
    };
  }, []);

  return (
    <main id="main" className="content-column projects-content">
      <section className="tech-hero" aria-labelledby="projects-title" data-viewport-section>
        <div data-reveal>
          <h1 id="projects-title">{projectsIntro.title}</h1>
          <p className="tech-hero__subhead">{projectsIntro.description}</p>
        </div>
        <PortfolioTerminal
          command={projectsIntro.command}
          output={projectNames.join(" · ")}
          ariaLabel="Scripted project listing"
        />
      </section>

      <ul className="projects-grid" aria-label="Project list">
        {projects.map((project) => (
          <li key={project.id}>
            <article className="project-card card" aria-labelledby={`${project.id}-title`}>
              <figure className="project-card__visual">
                <img src={project.visual} alt="" width="640" height="360" loading="lazy" decoding="async" />
                <figcaption>Concept illustration</figcaption>
              </figure>
              <div className="project-card__body">
                <h2 id={`${project.id}-title`}>{project.name}</h2>
                <p className="project-card__type">{project.type}</p>
                <p className="project-card__status">{project.status}</p>
                <p>{project.description}</p>
                {project.note && <p className="project-card__note">{project.note}</p>}
                <dl className="project-card__details">
                  <div>
                    <dt>Primary languages</dt>
                    <dd>{project.languages}</dd>
                  </div>
                  <div>
                    <dt>Technologies</dt>
                    {project.stack.map(({ name, technologies }) => (
                      <dd key={name ?? technologies}>
                        {name && <strong>{name}: </strong>}{technologies}
                      </dd>
                    ))}
                  </div>
                </dl>
                {project.sources && (
                  <ul className="project-card__sources" aria-label="Public source links">
                    {project.sources.map(({ label, href }) => (
                      <li key={href}><a href={href}>{label} <span aria-hidden="true">↗</span></a></li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </main>
  );
}
