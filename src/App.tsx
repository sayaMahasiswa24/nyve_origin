import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { FRAGRANCES } from './data/fragrances'
import { preloadHeroAssets } from './utils/preload'
import { Navbar } from './components/Navbar'
import { HeroShowcase } from './components/HeroShowcase'
import { CollectionSection } from './components/CollectionSection'
import { ScentNotesSection } from './components/ScentNotesSection'
import { BrandStorySection } from './components/BrandStorySection'
import { DiscoveryModal, type DiscoveryMode } from './components/DiscoveryModal'
import { DiscoveryFooter } from './components/DiscoveryFooter'

gsap.registerPlugin(ScrollTrigger)

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export function App() {
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [modalMode, setModalMode] = useState<DiscoveryMode>('discovery-set')
  const lenisRef = useRef<Lenis | null>(null)
  const heroSwitchTimerRef = useRef<number | null>(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  const activeFragrance = FRAGRANCES[activeIndex]

  // Preload all 3 fragrance worlds at startup for zero-latency switching
  useEffect(() => {
    void preloadHeroAssets()
  }, [])

  // Lenis smooth scrolling synchronized with GSAP ticker
  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current?.destroy()
      lenisRef.current = null
      return
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  // Pause background scroll when modal is open (works with or without Lenis)
  useEffect(() => {
    const lenis = lenisRef.current
    if (!modalOpen) {
      lenis?.start()
      return
    }

    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      lenis?.start()
    }
  }, [modalOpen, prefersReducedMotion])

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId)
      if (!target) return
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(target, { offset: 0, duration: 1.15 })
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
      }
    },
    [prefersReducedMotion]
  )

  useEffect(() => {
    return () => {
      if (heroSwitchTimerRef.current !== null) {
        window.clearTimeout(heroSwitchTimerRef.current)
      }
    }
  }, [])

  const handleSelectAndScrollHero = useCallback(
    (index: number) => {
      if (heroSwitchTimerRef.current !== null) {
        window.clearTimeout(heroSwitchTimerRef.current)
        heroSwitchTimerRef.current = null
      }

      const heroEl = document.getElementById('hero')
      if (!heroEl) {
        setActiveIndex(index)
        return
      }

      const needsScroll = window.scrollY > 120 && !prefersReducedMotion
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(0, { duration: 0.65 })
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
      }

      if (needsScroll) {
        // Let scroll near the top before running Hero bottle choreography
        heroSwitchTimerRef.current = window.setTimeout(() => {
          heroSwitchTimerRef.current = null
          setActiveIndex(index)
        }, 400)
      } else {
        setActiveIndex(index)
      }
    },
    [prefersReducedMotion]
  )

  const handleOpenModal = useCallback((mode: DiscoveryMode) => {
    setModalMode(mode)
    setModalOpen(true)
  }, [])

  return (
    <div className="min-h-screen bg-[#090807] text-[#f5efe6]">
      <Navbar
        activeFragrance={activeFragrance}
        onNavigate={scrollToSection}
        onOpenDiscover={() => handleOpenModal('discovery-set')}
      />

      <main>
        <HeroShowcase
          activeIndex={activeIndex}
          onSelectIndex={setActiveIndex}
          onDiscoverFragrance={() => scrollToSection('notes')}
          isModalOpen={modalOpen}
          prefersReducedMotion={prefersReducedMotion}
        />

        <CollectionSection
          activeIndex={activeIndex}
          onSelectAndScrollHero={handleSelectAndScrollHero}
          prefersReducedMotion={prefersReducedMotion}
        />

        <ScentNotesSection
          activeIndex={activeIndex}
          onSelectIndex={setActiveIndex}
          prefersReducedMotion={prefersReducedMotion}
        />

        <BrandStorySection
          activeFragrance={activeFragrance}
          prefersReducedMotion={prefersReducedMotion}
        />
      </main>

      <DiscoveryFooter
        activeFragrance={activeFragrance}
        onOpenModal={handleOpenModal}
        onNavigate={scrollToSection}
        onSelectAndScrollHero={handleSelectAndScrollHero}
      />

      <DiscoveryModal
        isOpen={modalOpen}
        mode={modalMode}
        activeFragrance={activeFragrance}
        onClose={() => setModalOpen(false)}
        onChangeMode={setModalMode}
      />
    </div>
  )
}

export default App
