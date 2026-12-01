import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { gsap } from '../lib/scroll'
import { projects, type Project } from '../content'
import { ArrowIcon, ArrowUpRight, GitHubIcon, Reveal, spotlight } from './ui'
import { Preview } from './previews'

function ProjectCard({ p, i, onOpen }: { p: Project; i: number; onOpen: (id: string) => void }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 18 })
  const gx = useTransform(mx, [-0.5, 0.5], [0, 100])
  const gy = useTransform(my, [-0.5, 0.5], [0, 100])
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,.16), transparent 55%)`

  const onMove = (e: RPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <article
      className="pcard glass spot"
      style={{ '--hue': p.hue, '--i': i } as CSSProperties}
      onPointerMove={spotlight}
      aria-labelledby={`card-${p.id}`}
    >
      <div className="pcard-dim" aria-hidden="true" />

      <div className="pcard-info">
        <div className="pcard-top">
          <span className="mono">
            {p.index} <span className="dim">/ 0{projects.length}</span>
          </span>
          <span className="tag">{p.category}</span>
        </div>

        <h3 id={`card-${p.id}`} className="pcard-title">
          <button type="button" className="stretch" onClick={() => onOpen(p.id)}>
            {p.name}
          </button>
        </h3>
        <p className="pcard-tagline">{p.tagline}</p>

        {p.metrics.length > 0 && (
          <dl className="pcard-metrics">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <ul className="tag-row" aria-label="Technology stack">
          {p.stack.slice(0, 5).map((t) => (
            <li key={t} className="tag">{t}</li>
          ))}
          {p.stack.length > 5 && <li className="tag tag-more">+{p.stack.length - 5}</li>}
        </ul>

        <div className="pcard-links">
          <span className="pcard-cta">
            Read case study <ArrowIcon size={16} />
          </span>
          {p.github && (
            <a className="text-link" href={p.github} target="_blank" rel="noreferrer noopener">
              <GitHubIcon size={16} /> Repository
            </a>
          )}
          {p.demo && (
            <a className="text-link" href={p.demo} target="_blank" rel="noreferrer noopener">
              Live demo <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </div>

      <div className="pcard-visual" onPointerMove={onMove} onPointerLeave={onLeave} onClick={() => onOpen(p.id)}>
        <motion.div className="pcard-tilt" style={{ rotateX: rx, rotateY: ry }}>
          <Preview kind={p.preview} />
          <motion.span className="glare" style={{ background: glare }} aria-hidden="true" />
        </motion.div>
      </div>
    </article>
  )
}

export default function Work({ onOpen }: { onOpen: (id: string) => void }) {
  const stack = useRef<HTMLDivElement>(null)

  // On wide screens the cards stack like a deck: earlier cards recede as the next one arrives.
  useLayoutEffect(() => {
    const el = stack.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1100px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = Array.from(el.querySelectorAll<HTMLElement>('.pcard'))
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        const st = { trigger: next, start: 'top 88%', end: 'top 14%', scrub: true }
        gsap.to(card, { scale: 0.94, ease: 'none', transformOrigin: '50% 0%', scrollTrigger: st })
        gsap.to(card.querySelector('.pcard-dim'), { opacity: 0.7, ease: 'none', scrollTrigger: st })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="container">
        <p className="eyebrow">
          <span className="mono">02</span> Selected work
        </p>
        <div className="work-head">
          <Reveal>
            <h2 id="work-title" className="section-title">
              Case studies, written like <span className="serif grad-text">products</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lede">
              Three projects across AI agents, retrieval and databases. Open one for the problem, the approach and the architecture.
            </p>
          </Reveal>
        </div>

        <div className="work-stack" ref={stack}>
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} i={i} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  )
}
