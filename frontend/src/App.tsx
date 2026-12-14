import { useEffect, useState } from "react";
import type React from "react";
import { content, RESUME_URL, PHOTO_URL } from "./content";
import type { Project } from "./types";

/** Splits "Measured (context): a, b; c." into a caption and metric chips. Falls back to raw text. */
function parseMeasured(text: string): { context: string; metrics: string[] } | null {
  const m = text.trim().match(/^Measured\s*\(([^)]*)\)\s*:\s*([\s\S]*)$/i);
  if (!m) return null;
  const metrics = m[2]
    .split(/[;,]\s+/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
  return metrics.length ? { context: m[1].trim(), metrics } : null;
}

/** "Tagline. Rest of description." → tagline + body. */
function splitDescription(text: string): { tagline: string; body: string } {
  const i = text.indexOf(". ");
  if (i === -1 || i > 90) return { tagline: "", body: text };
  return { tagline: text.slice(0, i + 1), body: text.slice(i + 2) };
}

/** Adds the "in" class to .reveal elements as they scroll into view. */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Spotlight that follows the cursor across a card. */
const spotlight = (e: React.MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16" />
  </svg>
);
const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="3" />
    <path d="m3 6 9 7 9-7" />
  </svg>
);

const MAX_METRICS = 3;
const MAX_TAGS = 5;

function ProjectCard({ p, index, featured }: { p: Project; index: number; featured: boolean }) {
  const { tagline, body } = splitDescription(p.description);
  const measured = p.measured ? parseMeasured(p.measured) : null;
  const [open, setOpen] = useState(false);
  const extraTags = p.stack.length - MAX_TAGS;

  if (!featured) {
    return (
      <article className="pcard compact reveal" onMouseMove={spotlight}>
        <div className="pcard-head">
          <h3>{p.title}</h3>
          {p.live_url ? <span className="live-badge"><i />Live</span> : null}
        </div>
        <p className="pcard-body clamp">{tagline || body}</p>
        <div className="pcard-links">
          {p.live_url ? (
            <a className="text-link" href={p.live_url} target="_blank" rel="noreferrer">Live <ArrowIcon /></a>
          ) : null}
          {p.github_url ? (
            <a className="text-link" href={p.github_url} target="_blank" rel="noreferrer"><GithubIcon /> Source</a>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="pcard featured reveal" onMouseMove={spotlight}>
      <div className="pcard-head">
        <span className="pcard-index">{String(index + 1).padStart(2, "0")}</span>
        {p.live_url ? <span className="live-badge"><i />Live</span> : null}
      </div>
      <h3>{p.title}</h3>
      <p className="pcard-tagline">{tagline || body}</p>

      {measured ? (
        <div className="metric-chips">
          {measured.metrics.slice(0, MAX_METRICS).map((m) => (
            <span key={m} className="metric">{m}</span>
          ))}
        </div>
      ) : null}

      {tagline && body ? (
        <>
          {open ? (
            <div className="pcard-more">
              <p className="pcard-body">{body}</p>
              {p.measured ? <p className="metric-raw">{p.measured}</p> : null}
            </div>
          ) : null}
          <button type="button" className="details-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? "Hide details" : "Details"} <span className={`chev${open ? " up" : ""}`} aria-hidden="true">⌄</span>
          </button>
        </>
      ) : null}

      <div className="tags">
        {p.stack.slice(0, open ? undefined : MAX_TAGS).map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
        {!open && extraTags > 0 ? <span className="tag tag-more">+{extraTags}</span> : null}
      </div>
      <div className="pcard-links">
        {p.live_url ? (
          <a className="btn btn-sm" href={p.live_url} target="_blank" rel="noreferrer">Live demo <ArrowIcon /></a>
        ) : null}
        {p.github_url ? (
          <a className="btn btn-sm ghost" href={p.github_url} target="_blank" rel="noreferrer"><GithubIcon /> Source</a>
        ) : null}
      </div>
    </article>
  );
}

function PublicPage() {
  const { profile, projects, skills, experience } = content;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onResize = () => window.innerWidth > 960 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);
  useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  const firstName = profile.name.split(" ")[0];
  const initials = profile.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const featured = projects.slice(0, 4);
  const more = projects.slice(featured.length);
  const liveCount = projects.filter((p) => p.live_url).length;
  const measuredProjects = projects.filter((p) => p.measured && parseMeasured(p.measured));
  const toolCount = new Set(skills.flatMap((g) => g.items)).size;
  const current = experience.find((e) => /present/i.test(e.period));
  const firstMeasured = measuredProjects[0];
  const headlineMetric = firstMeasured
    ? { project: firstMeasured.title, metric: parseMeasured(firstMeasured.measured)!.metrics[0] }
    : null;
  const navItems: [string, string][] = [
    ["#about", "About"],
    ...(experience.length ? ([["#experience", "Experience"]] as [string, string][]) : []),
    ["#projects", "Projects"],
    ["#skills", "Skills"],
    ["#education", "Education"],
    ["#contact", "Contact"],
  ];
  // "B.Sc. (Hons.) …, IIT Guwahati, expected June 2027, CGPA …" → degree + school
  const eduParts = profile.education.split(",").map((s) => s.trim()).filter(Boolean);
  const eduDegree = eduParts[0] || "";
  const eduSchool = eduParts[1] || eduParts[0] || "";

  return (
    <div className="site">
      <header className={`nav${scrolled || menuOpen ? " scrolled" : ""}${menuOpen ? " open" : ""}`}>
        <div className="nav-inner">
          <a className="brand" href="#top" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark">{initials}</span>
            <span className="brand-name">{profile.name}</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            {navItems.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <div className="nav-actions">
            <a className="btn btn-sm ghost nav-resume" href={RESUME_URL} target="_blank" rel="noreferrer">Resume</a>
            <a className="btn btn-sm nav-contact" href={`mailto:${profile.email}`}>Get in touch</a>
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
        <div id="mobile-menu" className="mobile-menu" hidden={!menuOpen}>
          <nav aria-label="Sections">
            {navItems.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
          </nav>
          <div className="mobile-menu-actions">
            <a className="btn ghost" href={RESUME_URL} target="_blank" rel="noreferrer"><DownloadIcon /> Resume</a>
            <a className="btn" href={`mailto:${profile.email}`}><MailIcon /> Get in touch</a>
          </div>
        </div>
      </header>
      {menuOpen ? <div className="menu-scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" /> : null}

      <main id="top">
        <section className="hero">
          <div className="hero-bg" aria-hidden="true">
            <div className="glow glow-a" />
            <div className="glow glow-b" />
            <div className="grid-bg" />
          </div>
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker">
                <span className="kicker-line" aria-hidden="true" />
                {profile.name} · {profile.title.split("|")[0].trim()}
              </p>

              <h1>
                Building production AI that&apos;s <span className="gradient-text">measured</span>, not just demoed.
              </h1>
              <p className="hero-lede">
                Hi, I&apos;m {firstName}. I design, evaluate and ship multi-agent LangGraph systems,
                citation-grounded RAG and text-to-SQL agents — with guardrails, abstention on weak
                evidence and live deployments.
              </p>

              <div className="hero-cta">
                <a className="btn btn-lg" href="#projects">View my work <ArrowIcon /></a>
                <a className="btn btn-lg ghost" href={RESUME_URL} download="Gautam_Keshri_Resume.pdf"><DownloadIcon /> Resume</a>
                <span className="cta-divider" aria-hidden="true" />
                <a className="social" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GithubIcon /></a>
                <a className="social" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedinIcon /></a>
              </div>

              <ul className="hero-facts">
                {current ? (
                  <li><span>Now</span><strong>{current.role}</strong><em>{current.company}</em></li>
                ) : null}
                {eduSchool ? (
                  <li><span>Education</span><strong>{eduSchool}</strong><em>{eduDegree}</em></li>
                ) : null}
                <li><span>Status</span><strong className="status-on"><i className="pulse" />Open to full-time</strong><em>{profile.location}</em></li>
              </ul>
            </div>

            <div className="portrait-wrap">
              <div className="portrait-ring" aria-hidden="true" />
              <figure className="portrait">
                <img src={PHOTO_URL} alt={`Portrait of ${profile.name}`} width={800} height={1036} decoding="async" />
              </figure>
              {current ? (
                <div className="float-chip chip-top">
                  <span className="chip-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="7" width="18" height="13" rx="2" />
                      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
                    </svg>
                  </span>
                  <div><em>Now</em><strong>{current.role} · {current.company.replace(/\s*\(.*\)$/, "")}</strong></div>
                </div>
              ) : null}
              {headlineMetric ? (
                <div className="float-chip chip-bottom">
                  <span className="chip-icon mono" aria-hidden="true">✓</span>
                  <div><em>{headlineMetric.project} · measured</em><strong className="mono">{headlineMetric.metric}</strong></div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="wrap">
            <div className="stats reveal">
              <div><strong>{projects.length}</strong><span>Projects shipped</span></div>
              <div><strong>{liveCount}</strong><span>Live demos</span></div>
              <div><strong>{measuredProjects.length}</strong><span>With measured evals</span></div>
              <div><strong>{toolCount}</strong><span>Tools in the stack</span></div>
            </div>
          </div>
        </section>

        {profile.summary ? (
          <section id="about" className="section wrap">
            <div className="about reveal">
              <div>
                <div className="section-head">
                  <span className="eyebrow">About</span>
                  <h2>Engineer first, demo second.</h2>
                </div>
                <p className="about-text">{profile.summary}</p>
              </div>

              {measuredProjects.length ? (
                <div className="terminal" aria-label="Latest measured evaluations">
                  <div className="terminal-bar">
                    <span /><span /><span />
                    <em>latest_evals.log</em>
                  </div>
                  <div className="terminal-body">
                    {measuredProjects.slice(0, 3).map((p) => {
                      const m = parseMeasured(p.measured)!;
                      return (
                        <div key={p.id} className="term-block">
                          <div className="term-line term-head">
                            <span><b>$</b> eval <span className="term-proj">{p.title}</span></span>
                            <span className="term-pass">MEASURED</span>
                          </div>
                          {m.metrics.slice(0, 2).map((x) => (
                            <div key={x} className="term-line term-ok"><b>✓</b> {x}</div>
                          ))}
                        </div>
                      );
                    })}
                    <div className="term-line"><b>$</b> <span className="caret" /></div>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {experience.length ? (
          <section id="experience" className="section wrap">
            <div className="section-head reveal">
              <span className="eyebrow">Where I work</span>
              <h2>Experience</h2>
            </div>
            <div className="timeline">
              {experience.map((e) => (
                <article key={`${e.role}-${e.company}`} className="xp reveal">
                  <span className="xp-dot" aria-hidden="true" />
                  <div className="xp-card" onMouseMove={spotlight}>
                    <div className="xp-head">
                      <div>
                        <h3>{e.role}</h3>
                        <p className="xp-company">{e.company}{e.location ? <span> · {e.location}</span> : null}</p>
                      </div>
                      {e.period ? (
                        <span className={`xp-period${/present/i.test(e.period) ? " now" : ""}`}>{e.period}</span>
                      ) : null}
                    </div>
                    {e.bullets.length ? (
                      <ul className="xp-bullets">
                        {e.bullets.map((b) => <li key={b}>{b}</li>)}
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section id="projects" className="section wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Selected work</span>
            <h2>Projects</h2>
            <p>Flagship first — every project links to its live demo and source code.</p>
          </div>
          <div className="featured-grid">
            {featured.map((p, i) => (
              <ProjectCard key={p.id} p={p} index={i} featured />
            ))}
          </div>
          {more.length ? (
            <>
              <h3 className="sub-head reveal">More projects</h3>
              <div className="more-grid">
                {more.map((p, i) => (
                  <ProjectCard key={p.id} p={p} index={i + featured.length} featured={false} />
                ))}
              </div>
            </>
          ) : null}
        </section>

        <section id="skills" className="section wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Toolkit</span>
            <h2>Skills</h2>
            <p>The stack behind the projects above.</p>
          </div>
          <div className="skills-grid">
            {skills.map((g, i) => (
              <div key={g.category} className="skill-card reveal" onMouseMove={spotlight}>
                <div className="skill-top">
                  <span className="skill-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{g.category}</h3>
                </div>
                <div className="tags">
                  {g.items.map((item) => (
                    <span key={item} className="tag">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="education" className="section wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Background</span>
            <h2>Education</h2>
          </div>
          <div className="edu-grid">
            {profile.education ? (
              <div className="edu-card reveal">
                <span className="edu-icon" aria-hidden="true">🎓</span>
                <div><span className="edu-kind">Degree</span><p>{profile.education}</p></div>
              </div>
            ) : null}
            {profile.certification ? (
              <div className="edu-card reveal">
                <span className="edu-icon" aria-hidden="true">📜</span>
                <div><span className="edu-kind">Certification</span><p>{profile.certification}</p></div>
              </div>
            ) : null}
          </div>
        </section>

        <section id="contact" className="section wrap">
          <div className="contact reveal">
            <div className="contact-glow" aria-hidden="true" />
            <span className="eyebrow">Contact</span>
            <h2>Let&apos;s build something that works in production.</h2>
            <p>Looking for a full-time AI Engineer / Generative AI Engineer role. The fastest way to reach me is email.</p>
            <div className="contact-actions">
              <a className="btn btn-lg" href={`mailto:${profile.email}`}><MailIcon /> {profile.email}</a>
              <a className="btn btn-lg ghost" href={RESUME_URL} download="Gautam_Keshri_Resume.pdf"><DownloadIcon /> Download resume</a>
              <a className="btn btn-lg ghost" href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon /> LinkedIn</a>
              <a className="btn btn-lg ghost" href={profile.github} target="_blank" rel="noreferrer"><GithubIcon /> GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} {profile.name} · {profile.location}</span>
      </footer>
    </div>
  );
}

export default function App() {
  return <PublicPage />;
}
