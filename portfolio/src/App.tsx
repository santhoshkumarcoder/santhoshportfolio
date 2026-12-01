import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { initSmoothScroll } from './lib/scroll'
import { projects } from './content'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Work from './components/Work'
import ProjectDetail from './components/ProjectDetail'
import { About, Contact, Experience, Footer, Marquee } from './components/Sections'
import { CursorGlow, ScrollProgress } from './components/ui'

const parse = (hash: string) => {
  const m = /^#case-([a-z0-9-]+)$/.exec(hash)
  return m && projects.some((p) => p.id === m[1]) ? m[1] : null
}

/** Case studies are routed on the URL hash (#case-support) so they can be shared and the back button works. */
function useCaseRoute() {
  const [caseId, setCaseId] = useState<string | null>(() => parse(window.location.hash))
  const pushed = useRef(false)

  useEffect(() => {
    const on = () => setCaseId(parse(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const open = useCallback((id: string) => {
    setCaseId(id)
    try {
      window.location.hash = `case-${id}`
      pushed.current = true
    } catch {
      /* hash routing can be blocked in some embeds; state still drives the UI */
    }
  }, [])

  const close = useCallback(() => {
    setCaseId(null)
    try {
      if (pushed.current) {
        pushed.current = false
        window.history.back()
      } else if (window.location.hash.startsWith('#case-')) {
        window.location.hash = ''
      }
    } catch {
      /* ignore */
    }
  }, [])

  const swap = useCallback((id: string) => {
    setCaseId(id)
    try {
      window.location.hash = `case-${id}`
    } catch {
      /* ignore */
    }
  }, [])

  return { caseId, open, close, swap }
}

export default function App() {
  const { caseId, open, close, swap } = useCaseRoute()
  const project = projects.find((p) => p.id === caseId) ?? null

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return initSmoothScroll()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <CursorGlow />
      <ScrollProgress />

      <div className="page" inert={!!project}>
        <Nav />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Marquee />
          <About />
          <Work onOpen={open} />
          <Experience />
          <Contact />
        </main>
        <Footer />
      </div>

      <AnimatePresence mode="wait">
        {project && <ProjectDetail key={project.id} project={project} onClose={close} onNavigate={swap} />}
      </AnimatePresence>
    </MotionConfig>
  )
}
