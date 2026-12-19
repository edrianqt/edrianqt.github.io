import { asset } from '../lib/router';

const ongoingProjects = [
  {
    id: 'aura',
    name: 'AURA',
    category: 'Fragrance storefront',
    description: 'An immersive fragrance collection with a scent finder and a customizable bottle atelier.',
    url: 'https://aura.edrian.dev/',
  },
  {
    id: 'discover-siargao',
    name: 'Discover Siargao',
    category: 'Interactive island atlas',
    description: 'A 3D terrain explorer and destination guide to Siargao and Bucas Grande.',
    url: 'https://siargao.edrian.dev/',
  },
  {
    id: 'terra',
    name: 'TERRA',
    category: 'Earth intelligence dashboard',
    description: 'An interactive globe for exploring weather, earthquakes, natural events, and satellite orbits.',
    url: 'https://terra.edrian.dev/',
  },
] as const;

export function OngoingProjects() {
  return (
    <section id="ongoing-projects" className="ongoing-projects" aria-labelledby="ongoing-projects-h">
      <div className="wrap">
        <h2 id="ongoing-projects-h" data-reveal>Ongoing projects</h2>
        <ul className="client-grid">
          {ongoingProjects.map((project) => (
            <li key={project.id} data-reveal>
              <a
                className="client ongoing-project"
                href={project.url}
                aria-labelledby={`ongoing-title-${project.id} ongoing-link-${project.id}`}
              >
                <span className="shot">
                  <img
                    src={asset(`images/ongoing/${project.id}.webp`)}
                    alt=""
                    width={640}
                    height={400}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <div className="meta">
                  <p className="mono lime">{project.category}</p>
                  <h3 id={`ongoing-title-${project.id}`}>{project.name}</h3>
                  <p className="soft">{project.description}</p>
                  <span id={`ongoing-link-${project.id}`} className="mono ongoing-project-link">
                    Visit live site <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
