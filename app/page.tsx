import Link from 'next/link'
import EventDiagram from '@/components/EventDiagram'
import FlowDiagram from '@/components/FlowDiagram'
import PlatformDiagram from '@/components/PlatformDiagram'
import StockRace from '@/components/StockRace'
import { BookCall, SiteFooter, SiteHeader } from '@/components/SiteChrome'
import Vault from '@/components/Vault'
import { background, experience, links, projects, toolkit, type Project } from '@/lib/site'

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Sumit Rai',
  jobTitle: 'Software Developer',
  knowsAbout: ['Backend engineering', 'Event-driven systems', 'Microservices', 'Applied AI'],
  sameAs: Object.values(links),
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <p className="project-links">
      {project.links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
          {link.label}
          <span className="sr-only"> for {project.name}, opens in a new tab</span>
        </a>
      ))}
    </p>
  )
}

/** The strip along the foot of an engineering drawing. */
function TitleBlock({ project }: { project: Project }) {
  return (
    <div className="title-block">
      <p>
        <strong>{project.name}</strong> {project.kind}
      </p>
      <p>Drawn from its source code</p>
      <ProjectLinks project={project} />
    </div>
  )
}

function ProjectNotes({ project }: { project: Project }) {
  return (
    <div className="notes">
      <div>
        <p className="lede">{project.description}</p>
        <p className="stack">
          <strong>Built with</strong> {project.stack.join(', ')}
        </p>
      </div>
      {project.points && (
        <ul>
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Diagram({ project }: { project: Project }) {
  if (project.system) return <EventDiagram name={project.name} system={project.system} />
  if (project.platform) return <PlatformDiagram platform={project.platform} />
  return <FlowDiagram flow={project.flow} />
}

export default function Page() {
  // The first project opens the page, the next two get a full sheet, the rest are listed.
  const [lead, ...others] = projects
  const large = others.slice(0, 2)
  const rest = others.slice(2)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Vault />

      <div id="site">
        <a className="skip-link" href="#work">Skip to systems</a>
        <SiteHeader motion />

        <main>
          <div className="blue band">
            <section className="intro" aria-labelledby="name">
              <h1 id="name">Sumit Rai</h1>
              <p>
                I&apos;m a software developer in Mumbai. I build backends out of small services that talk through events, and
                the AI features that plug into them. Below is {lead.name}, my inventory platform. Pick an event to trace it.
              </p>
            </section>

            <section id="work" aria-labelledby="lead-title">
              <h2 id="lead-title" className="sr-only">{lead.name}, {lead.kind}</h2>
              <div className="sheet">
                <Diagram project={lead} />
                <TitleBlock project={lead} />
              </div>
              <ProjectNotes project={lead} />
              {lead.trial && <StockRace trial={lead.trial} />}
            </section>
          </div>

          {large.map((project) => (
            <section key={project.id} id={project.id} className="system band" aria-labelledby={`${project.id}-title`}>
              <h2 id={`${project.id}-title`}>{project.name}</h2>
              {project.summary && <p className="summary">{project.summary}</p>}
              <ProjectNotes project={project} />
              <div className="sheet">
                <Diagram project={project} />
                <TitleBlock project={project} />
              </div>
            </section>
          ))}

          <section className="more band" aria-labelledby="more-title">
            <div className="section-head">
              <h2 id="more-title">More work</h2>
              <p>Three more from the 80+ projects I&apos;ve built.</p>
            </div>
            {rest.map((project) => (
              <article key={project.id} id={project.id}>
                <header>
                  <h3>{project.name}</h3>
                  <p>{project.kind}</p>
                  {project.status && <p className="status">{project.status}</p>}
                  <ProjectLinks project={project} />
                </header>
                <div>
                  <Diagram project={project} />
                  <ProjectNotes project={project} />
                </div>
              </article>
            ))}
          </section>

          <section id="experience" className="experience blue band" aria-labelledby="experience-title">
            <h2 id="experience-title">Experience</h2>
            <div className="experience-grid">
              <ol className="jobs">
                {experience.map((job) => (
                  <li key={job.id}>
                    <p className="period">{job.period}</p>
                    <div>
                      <h3>{job.role}</h3>
                      <p className="company">{job.company}</p>
                      <p>{job.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="background">
                {background.map((group) => (
                  <section key={group.title}>
                    <h3>{group.title}</h3>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.name}>
                          <strong>{item.name}</strong>
                          <span>{item.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          </section>

          <section id="toolkit" className="toolkit band" aria-labelledby="toolkit-title">
            <div className="section-head">
              <h2 id="toolkit-title">Toolkit</h2>
              <p>What I can take on, and what I build it with.</p>
            </div>
            <dl>
              {toolkit.map((row) => (
                <div key={row.need}>
                  <dt>{row.need}</dt>
                  <dd>{row.tools.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="closing blue band" aria-labelledby="closing-title">
            <h2 id="closing-title">Have a system to build or untangle?</h2>
            <div>
              <p>Send me the problem as it stands. I usually reply within 24 hours.</p>
              <div className="actions">
                <Link className="button" href="/contact">Send a message</Link>
                <BookCall className="button button-outline" />
              </div>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </>
  )
}
