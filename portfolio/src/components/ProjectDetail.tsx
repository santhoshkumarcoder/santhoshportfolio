import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { lockScroll } from '../lib/scroll'
import { projects, type ArchLayer, type Project } from '../content'
import { ArrowIcon, ArrowUpRight, GitHubIcon, MagneticButton } from './ui'
import { Preview } from './previews'

const ease = [0.22, 1, 0.36, 1] as const

export function Architecture({ layers }: { layers: ArchLayer[] }) {
  return (
    <div className="arch" role="list" aria-label="System architecture, from input on the left to output on the right">
      {layers.map((l, i) => (
        <Fragment key={l.title}>
          <div className="arch-col" role="listitem">
            <h3 className="mono">{l.title}</h3>
            <ul>
              {l.nodes.map((n) => (
                <li key={n} className="arch-node">{n}</li>
              ))}
            </ul>
          </div>
          {i < layers.length - 1 && (
            <div className="arch-link" aria-hidden="true">
              <svg viewBox="0 0 48 12" preserveAspectRatio="none">
                <path className="flow" d="M0 6H42" />
                <path d="m38 2 6 4-6 4" />
              </svg>
            </div>
          )}
        </Fragment>
      ))}
    </div>
  )
}

function Block({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.section
      className={`d-block ${className}`}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease }}
    >
      {children}
    </motion.section>
  )
}

export default function ProjectDetail({
  project,
  onClose,
  onNavigate,
}: {
  project: Project
  onClose: () => void
  onNavigate: (id: string) => void
}) {
  const reduce = !!useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const idx = projects.findIndex((p) => p.id === project.id)
  const next = projects[(idx + 1) % projects.length]

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), reduce ? 0 : 700)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      // keep focus inside the dialog
      if (e.key === 'Tab' && root.current) {
        const f = root.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus())
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      prev?.focus?.({ preventScroll: true })
    }
  }, [onClose, reduce])

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: reduce ? 0 : 0.55 } },
  }
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
  }

  return (
    <motion.div
      ref={root}
      className="detail"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      data-lenis-prevent
      style={{ '--hue': project.hue } as CSSProperties}
      initial={reduce ? { opacity: 0 } : { clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: reduce ? 0.2 : 0.85, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="detail-bar">
        <button ref={closeRef} type="button" className="back-btn" onClick={onClose}>
          <ArrowIcon size={16} className="flip" /> All projects
        </button>
        <span className="mono dim detail-count">
          {project.index} / 0{projects.length}
        </span>
        <div className="detail-bar-links">
          {project.github && (
            <a className="icon-btn" href={project.github} target="_blank" rel="noreferrer noopener" aria-label={`${project.name} repository on GitHub`}>
              <GitHubIcon size={19} />
            </a>
          )}
        </div>
      </div>

      <div className="detail-inner">
        <motion.header className="d-hero" variants={container} initial="hidden" animate="show">
          <motion.p className="mono eyebrow-inline" variants={item}>
            <span className="tag">{project.category}</span>
          </motion.p>
          <motion.h1 id="detail-title" className="d-title" variants={item}>
            {project.name}
          </motion.h1>
          <motion.p className="d-tagline serif" variants={item}>
            {project.tagline}
          </motion.p>
          <motion.dl className="d-meta" variants={item}>
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            {project.year && <div><dt>Year</dt><dd>{project.year}</dd></div>}
            <div><dt>Status</dt><dd>{project.status}</dd></div>
            <div><dt>Stack</dt><dd>{project.stack.slice(0, 3).join(', ')}</dd></div>
          </motion.dl>
          <motion.div className="d-actions" variants={item}>
            {project.github && (
              <MagneticButton href={project.github} target="_blank" rel="noreferrer noopener">
                <GitHubIcon size={17} /> View repository
              </MagneticButton>
            )}
            {project.demo ? (
              <MagneticButton variant="ghost" href={project.demo} target="_blank" rel="noreferrer noopener">
                Live demonstration <ArrowUpRight size={16} />
              </MagneticButton>
            ) : null}
          </motion.div>
        </motion.header>

        <motion.div
          className="d-preview"
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: reduce ? 0 : 0.8, duration: 1.1, ease }}
        >
          <Preview kind={project.preview} />
        </motion.div>

        <Block className="d-two">
          <div>
            <h2 className="d-h"><span className="mono">01</span> The problem</h2>
            <p className="d-p">{project.problem}</p>
          </div>
          <div>
            <h2 className="d-h"><span className="mono">02</span> The solution</h2>
            <p className="d-p">{project.solution}</p>
          </div>
        </Block>

        {project.metrics.length > 0 && (
          <Block>
            <dl className="d-metrics">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}

        <Block>
          <h2 className="d-h"><span className="mono">03</span> Architecture</h2>
          <Architecture layers={project.architecture} />
        </Block>

        <Block>
          <h2 className="d-h"><span className="mono">04</span> Key features</h2>
          <ul className="feat-grid">
            {project.features.map((f, i) => (
              <li key={f.title} className="feat glass">
                <span className="mono dim">{String(i + 1).padStart(2, '0')}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block>
          <h2 className="d-h"><span className="mono">05</span> Technology stack</h2>
          <ul className="tag-row tag-row-lg" aria-label="Technology stack">
            {project.stack.map((t) => (
              <li key={t} className="tag">{t}</li>
            ))}
          </ul>
        </Block>

        <Block className="d-next-wrap">
          <button type="button" className="d-next" onClick={() => onNavigate(next.id)}>
            <span className="mono dim">Next case study</span>
            <span className="d-next-title">
              {next.name} <ArrowIcon size={34} />
            </span>
            <span className="d-next-tag">{next.tagline}</span>
          </button>
        </Block>
      </div>
    </motion.div>
  )
}
