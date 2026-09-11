'use client'

import { useEffect, useState } from 'react'
import InteractiveBackground from '@/components/InteractiveBackground'

const rawCalUrl = process.env.NEXT_PUBLIC_CAL_URL
const CAL_URL = rawCalUrl && !rawCalUrl.includes('your-username') && !rawCalUrl.includes('your-handle')
  ? rawCalUrl
  : '/contact'
const isExternalCal = CAL_URL.startsWith('http')
const heroLines = ['scalable systems.', 'better products.', 'clearer thinking.', 'ambitious builds.', 'what comes next.']

const projects = [
  { name: 'Inventendo', category: 'Backend · Logistics intelligence', description: 'An event-driven inventory platform with operational dashboards, anomaly detection, subscriptions, and real-time system insights.', tags: ['Next.js', 'Spring Boot', 'Kafka', 'Kubernetes'], demo: 'https://cloudspan-inventory.lovable.app/', repo: 'https://github.com/SUMIT74184/Inventendo' },
  { name: 'Wolfdire', category: 'AI · Publishing platform', description: 'A creator publishing platform with monetization, asynchronous analytics, payment workflows, and RAG-enabled article summarization.', tags: ['Next.js', 'Microservices', 'Redis', 'GENAI'], demo: 'https://v0-wolf-dire.vercel.app/', repo: 'https://github.com/SUMIT74184/WolfDir/tree/mc1' },
  { name: 'Ecomzy', category: 'Web · Student marketplace', description: 'A full-stack marketplace with a product catalog, cart, checkout, admin inventory, role-based access, and predictable client state.', tags: ['MongoDB', 'Express', 'React', 'Redux Toolkit'], repo: 'https://github.com/SUMIT74184/e-commerce' },
  { name: 'AegisGuard AI', category: 'AI safety · Agentic middleware', description: 'Enterprise safety middleware with a two-tier pipeline for toxic-content classification, prompt-injection defence, explainability tooling, JWT auth, and rate limiting.', tags: ['Python', 'Llama Guard 3', 'QLoRA', 'FastAPI', 'Redis'], demo: 'https://huggingface.co/Timios74/aegisguard-llama-guard', repo: 'https://huggingface.co/Timios74/aegisguard-llama-guard' },
  { name: 'ProdSuite MultiAgent', category: 'AI · Productivity suite', description: 'A multi-agent productivity system bringing together document-grounded research, code review, prompt evaluation, and LangGraph-powered web research workflows.', tags: ['RAG', 'LangGraph', 'MongoDB', 'Vector DB'], repo: 'https://github.com/SUMIT74184/AI-prod-Suite' },
]

const experience = [
  { role: 'Open Source & Freelance Developer', company: 'Self-employed', period: 'Jan 2025 — Present', text: 'Consulting on backend scalability, microservices, API architecture, React Native apps, and cloud infrastructure.' },
  { role: 'Software Developer Intern', company: 'Care Chain-AI', period: 'Feb 2025 — Aug 2025', text: 'Built scalable Spring Boot APIs, responsive React applications, AI service integrations, and Dockerized Kafka microservices.' },
  { role: 'Backend Intern', company: 'Deltecs Pvt Ltd', period: 'May 2024 — Dec 2024', text: 'Contributed to Java and Spring Boot APIs, SQL and MongoDB optimization, containerization, and CI/CD pipelines.' },
]

const services = [
  { title: 'Scalable backend systems', tag: 'Architecture & Scale' },
  { title: 'REST & GraphQL APIs', tag: 'Microservices & Specs' },
  { title: 'Kafka event pipelines', tag: 'Realtime Streaming' },
  { title: 'AI & LLM workflows', tag: 'RAG & Agentic Systems' },
  { title: 'React Native apps', tag: 'Mobile Engineering' },
  { title: 'Docker & cloud deployment', tag: 'DevOps & Containers' },
]

const skillsRow1 = ['Java', 'Spring Boot', 'TypeScript', 'Node.js', 'Next.js', 'FastAPI', 'Kafka', 'Redis']
const skillsRow2 = ['PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes', 'Python', 'React Native', 'LangGraph', 'GraphQL']

export default function Page() {
  const [heroLine, setHeroLine] = useState(0)

  useEffect(() => {
    const interval = window.setInterval(() => setHeroLine((current) => (current + 1) % heroLines.length), 3200)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <main>
      <InteractiveBackground />
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Sumit Rai home">
          <span className="wordmark-mark">SR</span>
          <span>Sumit Rai</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="/contact">Contact</a>
        </nav>
        <a
          className="header-cta"
          href={CAL_URL}
          {...(isExternalCal ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          Schedule a meeting <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div id="top" className="hero-wrap">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">Software developer · Backend · AI integrations</p>
          <h1 id="hero-title">
            Building systems
            <br />
            <em key={heroLine}>{heroLines[heroLine]}</em>
          </h1>
          <div className="hero-bottom">
            <p className="hero-intro">
              I&apos;m Sumit — a software developer focused on scalable backends, thoughtful products, and the space between a good idea and a working system.
            </p>
            <a className="text-link" href="#projects">
              View selected work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
        <div className="hero-note" aria-hidden="true">
          <span>Active since</span>
          <strong>2024</strong>
          <span>Always learning</span>
        </div>
      </div>

      <section id="about" className="split-section section-rule" aria-labelledby="about-title">
        <div className="section-label">
          <span>01</span>
          <span>About</span>
        </div>
        <div className="section-content about-content">
          <h2 id="about-title">
            Curiosity for the
            <br />
            <em>whole system.</em>
          </h2>
          <div className="about-copy">
            <p>
              I work across backend engineering, full-stack web, mobile apps, and AI integrations — turning complex requirements into reliable, usable software.
            </p>
            <p>
              My approach is practical and end-to-end: understand the problem, design the architecture, build with care, and keep learning from what happens in production.
            </p>
            <p className="motto">&quot;sumit rai learner&quot;</p>
          </div>
        </div>
      </section>

      <section id="projects" className="projects-section section-rule" aria-labelledby="projects-title">
        <div className="section-label">
          <span>02</span>
          <span>Selected work</span>
        </div>
        <div className="section-content">
          <div className="projects-heading">
            <h2 id="projects-title">
              Things I&apos;ve
              <br />
              <em>been building.</em>
            </h2>
            <span className="small-note">
              80+ projects
              <br />
              and counting
            </span>
          </div>
          <div className="project-list">
            {projects.map((project, index) => (
              <article className="project-item" key={project.name}>
                <div className="project-index">0{index + 1}</div>
                <div>
                  <span className="project-category">{project.category}</span>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <div className="project-tags">
                    {project.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="project-links">
                  <a href={project.demo || project.repo} target="_blank" rel="noreferrer">
                    View <span aria-hidden="true">↗</span>
                  </a>
                  {project.demo && (
                    <a href={project.repo} target="_blank" rel="noreferrer">
                      Code <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="services-section section-rule" aria-labelledby="services-title">
        <div className="section-label">
          <span>03</span>
          <span>What I do</span>
        </div>
        <div className="section-content services-content">
          <h2 id="services-title">
            From first
            <br />
            <em>commit to scale.</em>
          </h2>

          <div className="service-grid">
            {services.map((service, index) => (
              <div className="service-item" key={service.title}>
                <div className="service-header">
                  <span>0{index + 1}</span>
                  <div className="service-pulse-dot" />
                </div>
                <h3>
                  <span>{service.title}</span>
                  <span className="service-arrow" aria-hidden="true">→</span>
                </h3>
              </div>
            ))}
          </div>

          <div className="skills-marquee-wrap">
            <div className="skills-marquee-track">
              {[...skillsRow1, ...skillsRow1, ...skillsRow1].map((skill, index) => (
                <span className="skill-chip" key={`${skill}-${index}`}>
                  <span className="dot" />
                  {skill}
                </span>
              ))}
            </div>
            <div className="skills-marquee-track skills-marquee-reverse">
              {[...skillsRow2, ...skillsRow2, ...skillsRow2].map((skill, index) => (
                <span className="skill-chip" key={`${skill}-${index}`}>
                  <span className="dot" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="experience" className="experience-section section-rule" aria-labelledby="experience-title">
        <div className="section-label">
          <span>04</span>
          <span>Experience</span>
        </div>
        <div className="section-content">
          <h2 id="experience-title">
            Learning by
            <br />
            <em>doing.</em>
          </h2>
          <div className="experience-list">
            {experience.map((item) => (
              <article className="experience-item" key={item.company}>
                <div>
                  <span>{item.period}</span>
                  <h3>{item.role}</h3>
                  <strong>{item.company}</strong>
                </div>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="contact-section" aria-labelledby="contact-title">
        <div className="contact-kicker">Let&apos;s build</div>
        <div className="contact-main">
          <h2 id="contact-title">
            Have a system,
            <br />
            <em>or an idea to explore?</em>
          </h2>
          <p>Tell me what you&apos;re working on. Start with a note or choose a time for a conversation.</p>
          <div className="contact-actions">
            <a
              className="button button-light"
              href={CAL_URL}
              {...(isExternalCal ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              Schedule a meeting <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="/contact">
              Contact me <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <span>© 2026 Sumit Rai</span>
        <span>Backend · Web · Mobile · AI</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  )
}
