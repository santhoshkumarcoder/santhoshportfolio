import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../content'
import { scrollToId, scrollToTop } from '../lib/scroll'
import { CloseIcon, MagneticButton } from './ui'

const items = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export default function Nav() {
  const [active, setActive] = useState<string>('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    const top = document.getElementById('top')
    const topIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(''), { rootMargin: '-45% 0px -45% 0px' })
    if (top) topIo.observe(top)
    return () => {
      io.disconnect()
      topIo.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // wait one frame so the menu's scroll lock is released first
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <header className="nav-wrap">
      <motion.nav
        className="nav glass"
        aria-label="Primary"
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <a
          className="brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            scrollToTop()
          }}
          aria-label={`${profile.name}, back to top`}
        >
          <span className="brand-mark" aria-hidden="true">{profile.initials}</span>
          <span className="brand-name">{profile.name}</span>
        </a>

        <ul className="nav-links">
          {items.map((it) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                className="nav-link"
                aria-current={active === it.id ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(it.id)
                }}
              >
                {active === it.id && (
                  <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                )}
                <span className="nav-label">{it.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-cta">
          <MagneticButton size="sm" onClick={() => go('contact')} strength={0.25}>
            Hire me
          </MagneticButton>
        </div>

        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon size={20} /> : <span className="burger" aria-hidden="true"><i /><i /></span>}
        </button>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul>
              {items.map((it, i) => (
                <motion.li
                  key={it.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <a
                    href={`#${it.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      go(it.id)
                    }}
                  >
                    <span className="mono dim">0{i + 1}</span>
                    {it.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <p className="mono dim mobile-menu-foot">{profile.email}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
