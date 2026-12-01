import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { gsap, scrollToTop } from '../lib/scroll'
import { disciplines, education, experience, profile, stack, stats } from '../content'
import { ArrowUpRight, CopyIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MagneticButton, Reveal, spotlight } from './ui'

/* ───────────── tech marquee ───────────── */

export function Marquee() {
  const row = [...stack, ...stack]
  return (
    <div className="marquee" role="img" aria-label={`Technologies: ${stack.join(', ')}`}>
      <div className="marquee-track" aria-hidden="true">
        {row.map((t, i) => (
          <span className="marquee-item" key={i}>
            {t}
            <i />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ───────────── about ───────────── */

function Statement() {
  const ref = useRef<HTMLHeadingElement>(null)
  const words = profile.statement.split(' ')

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.w'),
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: 0.6 },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <h2 className="statement" ref={ref} aria-label={profile.statement}>
      {words.map((w, i) => (
        <span className="w" key={i} aria-hidden="true">
          {w}{' '}
        </span>
      ))}
    </h2>
  )
}

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.textContent = `${value}${suffix}`
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.textContent = `0${suffix}`
    const o = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(o, {
        v: value,
        duration: 1.8,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = `${Math.round(o.v)}${suffix}`
        },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [value, suffix])
  return <span ref={ref} className="stat-num" aria-label={`${value}${suffix}`} />
}

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-eyebrow">
      <div className="container">
        <p id="about-eyebrow" className="eyebrow">
          <span className="mono">01</span> About
        </p>
        <Statement />

        <Reveal className="bio" stagger={0.12}>
          {profile.bio.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>

        <div className="disc-grid">
          {disciplines.map((d, i) => (
            <Reveal key={d.n} delay={i * 0.08}>
              <article className="disc glass spot" onPointerMove={spotlight}>
                <header>
                  <span className="mono disc-n">{d.n}</span>
                  <h3>{d.title}</h3>
                </header>
                <p className="disc-text">{d.text}</p>
                <ul className="disc-points">
                  {d.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <ul className="tag-row" aria-label="Key technologies">
                  {d.tags.map((t) => (
                    <li key={t} className="tag">{t}</li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="stats" stagger={0.1}>
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <Counter value={s.value} suffix={s.suffix} />
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

/* ───────────── experience ───────────── */

export function Experience() {
  const line = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const el = line.current
    const parent = wrap.current
    if (!el || !parent || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: parent, start: 'top 70%', end: 'bottom 70%', scrub: 0.5 } },
      )
    }, parent)
    return () => ctx.revert()
  }, [])

  return (
    <section id="experience" className="section" aria-labelledby="exp-title">
      <div className="container">
        <p className="eyebrow">
          <span className="mono">03</span> Experience
        </p>
        <Reveal as="div">
          <h2 id="exp-title" className="section-title">
            Where the work <span className="serif grad-text">happened</span>
          </h2>
        </Reveal>

        <ol className="timeline" ref={wrap}>
          <div className="timeline-rail" aria-hidden="true">
            <div className="timeline-fill" ref={line} />
          </div>
          {experience.map((e) => (
            <li key={e.role + e.org} className="tl-item">
              <span className="tl-dot" aria-hidden="true" />
              <Reveal>
                <article className="tl-card glass spot" onPointerMove={spotlight}>
                  <header>
                    <p className="mono dim">{e.period}</p>
                    <h3>
                      {e.role} <span className="dim">· {e.org}</span>
                    </h3>
                  </header>
                  <p>{e.text}</p>
                  <ul className="tag-row" aria-label="Technologies used">
                    {e.tags.map((t) => (
                      <li key={t} className="tag">{t}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="edu mono">
          <span className="dim">EDUCATION</span>
          <span>{education.degree}</span>
          <span className="dim">{education.school} · {education.period}</span>
        </Reveal>
      </div>
    </section>
  )
}

/* ───────────── contact ───────────── */

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')
  const reduce = useReducedMotion()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
    setTimeout(() => setCopied('idle'), 2400)
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact-glow" aria-hidden="true" />
      <div className="container">
        <p className="eyebrow">
          <span className="mono">04</span> Contact
        </p>
        <Reveal>
          <h2 id="contact-title" className="contact-title">
            Let&apos;s build something <span className="serif grad-text">that lasts.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="contact-sub">
            Open to AI Engineer roles. Email is the quickest way to reach me; LinkedIn and GitHub are below.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mail-row">
          <a className="mail-link" href={`mailto:${profile.email}`}>
            {profile.email}
            <ArrowUpRight size={34} className="mail-arrow" />
          </a>
          <button type="button" className="copy-btn" onClick={copy} aria-label="Copy email address">
            <CopyIcon size={16} />
            <span aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: 'inline-block' }}
                >
                  {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Select and copy' : 'Copy'}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
        </Reveal>

        <Reveal delay={0.2} className="contact-actions">
          <MagneticButton href={profile.linkedin} target="_blank" rel="noreferrer noopener">
            <LinkedInIcon size={17} /> LinkedIn
          </MagneticButton>
          <MagneticButton variant="ghost" href={profile.github} target="_blank" rel="noreferrer noopener">
            <GitHubIcon size={17} /> GitHub
          </MagneticButton>
          <MagneticButton variant="ghost" href={profile.cv} download>
            <DownloadIcon size={16} /> Download CV
          </MagneticButton>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row mono">
        <span className="dim">© 2026 {profile.name}</span>
        <span className="dim footer-built">React · GSAP · Framer Motion · Three.js</span>
        <button type="button" className="footer-top" onClick={scrollToTop}>
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
