import { lazy, Suspense, useCallback, type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { gsap, scrollToId } from '../lib/scroll'
import { modes, profile, type Mode } from '../content'
import { ArrowIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MagneticButton } from './ui'

const PointField = lazy(() => import('./PointField'))

const photos = import.meta.glob('../assets/profile.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const photoUrl = Object.values(photos)[0] as string | undefined

function Portrait() {
  return (
    <figure className="portrait">
      <div className="portrait-img">
        {photoUrl ? (
          <img src={photoUrl} alt={`Portrait of ${profile.name}`} width={264} height={336} />
        ) : (
          <svg viewBox="0 0 120 150" aria-hidden="true" className="portrait-ph">
            <defs>
              <linearGradient id="ph-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2a1f0c" />
                <stop offset="1" stopColor="#3a2508" />
              </linearGradient>
              <linearGradient id="ph-fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffc247" />
                <stop offset="1" stopColor="#e8820c" />
              </linearGradient>
            </defs>
            <rect width="120" height="150" fill="url(#ph-bg)" />
            <circle cx="60" cy="58" r="22" fill="url(#ph-fg)" opacity=".85" />
            <path d="M16 150c2-32 20-50 44-50s42 18 44 50Z" fill="url(#ph-fg)" opacity=".7" />
          </svg>
        )}
      </div>
      <figcaption>
        <span className="portrait-name">{profile.name}</span>
        <span className="mono dim">{photoUrl ? profile.location : 'Add src/assets/profile.jpg'}</span>
      </figcaption>
    </figure>
  )
}

function SplitName({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`name-line ${className ?? ''}`} aria-hidden="true">
      {text.split('').map((ch, i) => (
        <span className="name-mask" key={i}>
          <span className="name-ch" style={{ '--t': text.length > 1 ? i / (text.length - 1) : 0 } as CSSProperties}>{ch}</span>
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const reduce = !!useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const h1 = useRef<HTMLHeadingElement>(null)
  const coord = useRef<HTMLSpanElement>(null)
  const [mode, setMode] = useState<Mode>('database')
  const [introIdx, setIntroIdx] = useState(0)
  const [count, setCount] = useState(0)
  const userPicked = useRef(0)
  const onCount = useCallback((n: number) => setCount(n), [])

  // entrance choreography
  useLayoutEffect(() => {
    const el = root.current
    if (!el || reduce) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.name-ch', { yPercent: 115, rotate: 6, duration: 1.25, stagger: 0.05 }, 0.15)
        .from('.hero-fade', { opacity: 0, y: 24, duration: 1, stagger: 0.09 }, 0.45)
        .from('.hero-viewport', { opacity: 0, scale: 0.94, y: 30, duration: 1.4 }, 0.3)
        .from('.portrait', { opacity: 0, y: 40, rotate: -4, duration: 1.2 }, 0.9)
    }, el)
    return () => ctx.revert()
  }, [reduce])

  // letters respond to the pointer: lift and brighten with distance
  useEffect(() => {
    const heading = h1.current
    if (!heading || reduce || !window.matchMedia('(pointer: fine)').matches) return
    const chars = Array.from(heading.querySelectorAll<HTMLElement>('.name-ch'))
    let raf = 0
    let mx = -1e4
    let my = -1e4
    const paint = () => {
      raf = 0
      for (const c of chars) {
        const r = c.getBoundingClientRect()
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
        const k = Math.max(0, 1 - d / 220)
        c.style.setProperty('--k', k.toFixed(3))
      }
    }
    const move = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const leave = () => {
      mx = my = -1e4
      if (!raf) raf = requestAnimationFrame(paint)
    }
    heading.addEventListener('pointermove', move)
    heading.addEventListener('pointerleave', leave)
    return () => {
      heading.removeEventListener('pointermove', move)
      heading.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [reduce])

  // rotating introduction
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setIntroIdx((i) => (i + 1) % profile.intro.length), 3600)
    return () => clearInterval(t)
  }, [reduce])

  // the point field cycles by itself until the visitor picks a mode
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => {
      if (Date.now() - userPicked.current < 14000) return
      setMode((m) => modes[(modes.findIndex((x) => x.id === m) + 1) % modes.length].id)
    }, 5200)
    return () => clearInterval(t)
  }, [reduce])

  const active = modes.find((m) => m.id === mode)!

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="availability hero-fade">
            <span className="pulse-dot" aria-hidden="true" />
            <span>
              {profile.availability.label}
              <span className="dim"> · {profile.availability.detail}</span>
            </span>
          </p>

          <h1 id="hero-title" ref={h1} aria-label={profile.name} className="name">
            <SplitName text={profile.first} />
            <SplitName text={profile.last} className="serif grad-text" />
          </h1>

          <p className="role hero-fade">
            <span className="role-title">{profile.title}</span>
            <span className="role-sep" aria-hidden="true" />
            <span className="mono dim">{profile.disciplines}</span>
          </p>

          <p className="intro hero-fade" aria-live="off">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={introIdx}
                className="intro-text"
                initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={reduce ? undefined : { opacity: 0, y: -16, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="intro-i">I</span> {profile.intro[introIdx]}
              </motion.span>
            </AnimatePresence>
          </p>

          <div className="hero-actions hero-fade">
            <MagneticButton onClick={() => scrollToId('work')}>
              Explore projects <ArrowIcon size={16} />
            </MagneticButton>
            <MagneticButton variant="ghost" href={profile.cv} download>
              <DownloadIcon size={16} /> Download CV
            </MagneticButton>
            <div className="social">
              <a href={profile.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub profile" className="icon-btn">
                <GitHubIcon size={20} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn profile" className="icon-btn">
                <LinkedInIcon size={19} />
              </a>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="viewport-wrap">
          <div className="hero-viewport glass glow-border" role="group" aria-label="Interactive 3D point field. Move the pointer over it to disturb the points.">
            <Suspense fallback={null}>
              <PointField mode={mode} reduce={reduce} coordRef={coord} onCount={onCount} />
            </Suspense>
            <span className="hud hud-tl mono">
              <i className="live-dot" aria-hidden="true" /> POINT FIELD · LIVE
            </span>
            <span className="hud hud-tr mono">N = {count ? count.toLocaleString('en-US') : '…'}</span>
            <span className="hud hud-bl mono" aria-live="polite">
              {active.label.toUpperCase()} · {active.hud}
            </span>
            <span className="hud hud-br mono" ref={coord}>
              x 0.00 y 0.00
            </span>
            <span className="corner c-tl" aria-hidden="true" />
            <span className="corner c-tr" aria-hidden="true" />
            <span className="corner c-bl" aria-hidden="true" />
            <span className="corner c-br" aria-hidden="true" />
          </div>
          <Portrait />
          </div>

          <div className="mode-chips hero-fade" role="group" aria-label="Choose a discipline to reshape the point field">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                className="chip-btn"
                aria-pressed={mode === m.id}
                onClick={() => {
                  userPicked.current = Date.now()
                  setMode(m.id)
                }}
              >
                {mode === m.id && <motion.span layoutId="chip-pill" className="chip-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <button type="button" className="scroll-cue mono" onClick={() => scrollToId('about')} aria-label="Scroll to about section">
        <span>SCROLL</span>
        <span className="scroll-line" aria-hidden="true" />
      </button>
    </section>
  )
}
