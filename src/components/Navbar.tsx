import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import type { Fragrance } from '../data/fragrances'

interface NavbarProps {
  activeFragrance: Fragrance
  onNavigate: (sectionId: string) => void
  onOpenDiscover: () => void
}

const NAV_ITEMS = [
  { label: 'Collection', target: 'collection' },
  { label: 'Notes', target: 'notes' },
  { label: 'Our Story', target: 'story' },
  { label: 'Discover', target: 'discover' },
] as const

export function Navbar({
  activeFragrance,
  onNavigate,
  onOpenDiscover,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleNavClick = (target: string) => {
    setMobileMenuOpen(false)
    onNavigate(target)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-white/10 bg-[#090807]/75 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-black/55 to-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('hero')
          }}
          aria-label="NAYVE ORIGIN — Return to top"
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
        >
          <img
            src="/assets/logo.png"
            alt=""
            className="h-8 w-8 rounded-full object-cover ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-editorial text-lg font-medium tracking-[0.26em] text-[#f5efe6] uppercase transition-opacity group-hover:opacity-80 sm:text-xl">
            NAYVE ORIGIN
          </span>
          <span
            className="hidden h-1.5 w-1.5 rounded-full transition-colors duration-500 sm:inline-block"
            style={{ backgroundColor: activeFragrance.palette.accent }}
            aria-hidden="true"
          />
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNavClick(item.target)}
              className="cursor-pointer text-[11px] font-medium tracking-[0.22em] text-[#f5efe6]/78 uppercase transition-colors duration-300 hover:text-[#f5efe6] focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenDiscover}
            aria-label="Request private discovery set"
            className="cursor-pointer rounded-full border border-white/20 px-4 py-1.5 text-[10px] font-medium tracking-[0.22em] text-[#f5efe6] uppercase transition-all duration-300 hover:border-white/45 hover:bg-white/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            style={{
              borderColor: `${activeFragrance.palette.primary}66`,
            }}
          >
            Private Coffret
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/30 text-[#f5efe6] backdrop-blur-sm transition-colors hover:border-white/35 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-[#090807]/95 px-6 pb-6 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className="cursor-pointer py-1.5 text-left text-xs font-medium tracking-[0.24em] text-[#f5efe6]/85 uppercase transition-colors hover:text-white"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenDiscover()
              }}
              className="mt-2 cursor-pointer rounded-full border border-white/25 px-5 py-2.5 text-center text-[11px] font-medium tracking-[0.22em] text-[#f5efe6] uppercase"
            >
              Request Discovery Set
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
