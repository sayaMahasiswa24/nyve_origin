import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ArrowDownRight } from 'lucide-react'
import { FRAGRANCES, getNotesSummary, type Fragrance } from '../data/fragrances'

interface HeroShowcaseProps {
  activeIndex: number
  onSelectIndex: (index: number) => void
  onDiscoverFragrance: () => void
  isModalOpen: boolean
  prefersReducedMotion: boolean
}

export function HeroShowcase({
  activeIndex,
  onSelectIndex,
  onDiscoverFragrance,
  isModalOpen,
  prefersReducedMotion,
}: HeroShowcaseProps) {
  const heroRef = useRef<HTMLElement>(null)
  const bgRefs = useRef<(HTMLDivElement | null)[]>([])
  const bottleRefs = useRef<(HTMLDivElement | null)[]>([])
  const backParticleGroupRefs = useRef<(HTMLDivElement | null)[]>([])
  const frontParticleGroupRefs = useRef<(HTMLDivElement | null)[]>([])

  // Parallax containers driven solely via gsap.quickTo() (zero React re-renders)
  const bgParallaxRef = useRef<HTMLDivElement>(null)
  const backParticleParallaxRef = useRef<HTMLDivElement>(null)
  const bottleParallaxRef = useRef<HTMLDivElement>(null)
  const frontParticleParallaxRef = useRef<HTMLDivElement>(null)

  const copyContainerRef = useRef<HTMLDivElement>(null)
  const notesPanelRef = useRef<HTMLDivElement>(null)

  const prevIndexRef = useRef<number>(activeIndex)
  const isFirstMountRef = useRef(true)
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null)
  const ambientTweensRef = useRef<gsap.core.Tween[]>([])

  // Touch swipe tracking with vertical scroll preservation
  const pointerStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  })

  const activeFragrance: Fragrance = FRAGRANCES[activeIndex]
  const notesSummary = getNotesSummary(activeFragrance)

  const stepFragrance = (delta: number) => {
    onSelectIndex((activeIndex + delta + FRAGRANCES.length) % FRAGRANCES.length)
  }

  const getSlideLayers = (idx: number) =>
    [
      bgRefs.current[idx],
      bottleRefs.current[idx],
      backParticleGroupRefs.current[idx],
      frontParticleGroupRefs.current[idx],
    ].filter((el): el is HTMLDivElement => el !== null)

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepFragrance(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepFragrance(-1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, isModalOpen, onSelectIndex])

  // Desktop mouse parallax via gsap.quickTo()
  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl || prefersReducedMotion) return

    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (!finePointer) return

    const qBgX = gsap.quickTo(bgParallaxRef.current, 'x', {
      duration: 1.0,
      ease: 'power3.out',
    })
    const qBgY = gsap.quickTo(bgParallaxRef.current, 'y', {
      duration: 1.0,
      ease: 'power3.out',
    })
    const qBackX = gsap.quickTo(backParticleParallaxRef.current, 'x', {
      duration: 0.9,
      ease: 'power3.out',
    })
    const qBackY = gsap.quickTo(backParticleParallaxRef.current, 'y', {
      duration: 0.9,
      ease: 'power3.out',
    })
    const qBottleX = gsap.quickTo(bottleParallaxRef.current, 'x', {
      duration: 0.75,
      ease: 'power3.out',
    })
    const qBottleY = gsap.quickTo(bottleParallaxRef.current, 'y', {
      duration: 0.75,
      ease: 'power3.out',
    })
    const qFrontX = gsap.quickTo(frontParticleParallaxRef.current, 'x', {
      duration: 0.65,
      ease: 'power3.out',
    })
    const qFrontY = gsap.quickTo(frontParticleParallaxRef.current, 'y', {
      duration: 0.65,
      ease: 'power3.out',
    })

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = heroEl.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5

      qBgX(-nx * 14)
      qBgY(-ny * 10)
      qBackX(-nx * 22)
      qBackY(-ny * 14)
      qBottleX(nx * 24)
      qBottleY(ny * 14)
      qFrontX(nx * 46)
      qFrontY(ny * 26)
    }

    const handlePointerLeave = () => {
      qBgX(0)
      qBgY(0)
      qBackX(0)
      qBackY(0)
      qBottleX(0)
      qBottleY(0)
      qFrontX(0)
      qFrontY(0)
    }

    heroEl.addEventListener('pointermove', handlePointerMove)
    heroEl.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      heroEl.removeEventListener('pointermove', handlePointerMove)
      heroEl.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [prefersReducedMotion])

  // Continuous gentle ambient particle drift
  useEffect(() => {
    ambientTweensRef.current.forEach((t) => t.kill())
    ambientTweensRef.current = []

    if (prefersReducedMotion) return

    const particleNodes = heroRef.current?.querySelectorAll('[data-particle-drift]')
    if (!particleNodes) return

    particleNodes.forEach((node) => {
      const dx = Number(node.getAttribute('data-drift-x') || 10)
      const dy = Number(node.getAttribute('data-drift-y') || -10)
      const dur = Number(node.getAttribute('data-drift-dur') || 8)
      const rot = Number(node.getAttribute('data-drift-rot') || 2)

      const tween = gsap.to(node, {
        x: dx,
        y: dy,
        rotation: rot,
        duration: dur,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
      ambientTweensRef.current.push(tween)
    })

    return () => {
      ambientTweensRef.current.forEach((t) => t.kill())
      ambientTweensRef.current = []
    }
  }, [prefersReducedMotion])

  // Set initial visibility before browser paint without fighting GSAP opacity tweens on state updates
  useLayoutEffect(() => {
    FRAGRANCES.forEach((_, idx) => {
      const isCurrent = idx === activeIndex
      gsap.set(getSlideLayers(idx), {
        autoAlpha: isCurrent ? 1 : 0,
        scale: 1,
        rotation: 0,
        y: 0,
        zIndex: isCurrent ? 2 : 0,
      })
    })
    // Run once on mount; subsequent updates are driven by transition choreography
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Interrupt-safe GSAP Transition Choreography
  useEffect(() => {
    const fromIndex = prevIndexRef.current
    const toIndex = activeIndex
    prevIndexRef.current = toIndex

    // Kill any in-progress transition immediately to prevent overlaps/flicker
    transitionTlRef.current?.kill()

    const allTransitionNodes = FRAGRANCES.flatMap((_, idx) => getSlideLayers(idx))
    gsap.killTweensOf(allTransitionNodes)

    const copyTargets = copyContainerRef.current
      ? Array.from(copyContainerRef.current.querySelectorAll('[data-hero-stagger]'))
      : []
    const noteTargets = notesPanelRef.current
      ? Array.from(notesPanelRef.current.querySelectorAll('[data-hero-stagger]'))
      : []
    gsap.killTweensOf([...copyTargets, ...noteTargets])

    // Initial mount choreography
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false
      if (!prefersReducedMotion) {
        const introTl = gsap.timeline()
        transitionTlRef.current = introTl

        introTl.fromTo(
          bgRefs.current[toIndex],
          { scale: 1.06 },
          { scale: 1, duration: 1.3, ease: 'power2.out' },
          0
        )
        introTl.fromTo(
          bottleRefs.current[toIndex],
          { autoAlpha: 0, y: 20, scale: 0.94, rotation: -3 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 1.0,
            ease: 'power3.out',
          },
          0.1
        )
        introTl.fromTo(
          [...copyTargets, ...noteTargets],
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.06,
            ease: 'power3.out',
          },
          0.2
        )
      }
      return
    }

    if (fromIndex === toIndex) return

    // Snap any third (non-from, non-to) indices cleanly out of sight
    FRAGRANCES.forEach((_, idx) => {
      if (idx !== fromIndex && idx !== toIndex) {
        gsap.set(getSlideLayers(idx), { autoAlpha: 0, zIndex: 0 })
      }
    })

    const tl = gsap.timeline()
    transitionTlRef.current = tl

    if (prefersReducedMotion) {
      // Accessibility fallback: simple crossfade without scale/rotation sweeps
      const fromLayers = getSlideLayers(fromIndex)
      const toLayers = getSlideLayers(toIndex)
      gsap.set(fromLayers, { zIndex: 1 })
      gsap.set(toLayers, { zIndex: 2, scale: 1, rotation: 0, y: 0 })
      tl.to(fromLayers, { autoAlpha: 0, duration: 0.3 }, 0)
      tl.fromTo(toLayers, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.05)
      tl.fromTo(
        [...copyTargets, ...noteTargets],
        { opacity: 0 },
        { opacity: 1, duration: 0.35 },
        0.1
      )
      return
    }

    // Full 5-Step PRD Choreography
    // Step 1: Outgoing bottle exits smoothly with gentle lift and fade
    if (bottleRefs.current[fromIndex]) {
      gsap.set(bottleRefs.current[fromIndex], { zIndex: 1 })
      tl.to(
        bottleRefs.current[fromIndex],
        {
          autoAlpha: 0,
          y: -24,
          scale: 0.94,
          duration: 0.38,
          ease: 'power2.in',
        },
        0
      )
    }

    // Outgoing particles disperse gracefully
    if (backParticleGroupRefs.current[fromIndex]) {
      gsap.set(backParticleGroupRefs.current[fromIndex], { zIndex: 1 })
      tl.to(
        backParticleGroupRefs.current[fromIndex],
        { autoAlpha: 0, scale: 1.04, duration: 0.35, ease: 'power2.in' },
        0
      )
    }
    if (frontParticleGroupRefs.current[fromIndex]) {
      gsap.set(frontParticleGroupRefs.current[fromIndex], { zIndex: 1 })
      tl.to(
        frontParticleGroupRefs.current[fromIndex],
        { autoAlpha: 0, scale: 1.06, duration: 0.32, ease: 'power2.in' },
        0
      )
    }

    // Step 2: Background crossfade + subtle zoom (scale: 1.08 -> 1)
    if (bgRefs.current[fromIndex]) {
      gsap.set(bgRefs.current[fromIndex], { zIndex: 1 })
      tl.to(
        bgRefs.current[fromIndex],
        { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' },
        0.05
      )
    }
    if (bgRefs.current[toIndex]) {
      gsap.set(bgRefs.current[toIndex], { zIndex: 2 })
      tl.fromTo(
        bgRefs.current[toIndex],
        { autoAlpha: 0, scale: 1.08 },
        { autoAlpha: 1, scale: 1, duration: 1.15, ease: 'power2.out' },
        0.08
      )
    }

    // Step 3: Incoming bottle enters with scale and subtle rotation (-4deg -> 0deg, power3.out)
    if (bottleRefs.current[toIndex]) {
      gsap.set(bottleRefs.current[toIndex], { zIndex: 2 })
      tl.fromTo(
        bottleRefs.current[toIndex],
        { autoAlpha: 0, scale: 0.9, rotation: -4, y: 26 },
        {
          autoAlpha: 1,
          scale: 1,
          rotation: 0,
          y: 0,
          duration: 0.92,
          ease: 'power3.out',
        },
        0.2
      )
    }

    // Step 4: Editorial copy (title, description, scent notes) enters in crisp stagger
    if (copyTargets.length > 0) {
      tl.fromTo(
        copyTargets,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.075,
          ease: 'power3.out',
        },
        0.3
      )
    }
    if (noteTargets.length > 0) {
      tl.fromTo(
        noteTargets,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power3.out',
        },
        0.36
      )
    }

    // Step 5: Layered atmospheric particles enter (blurred behind bottle, crisp in front)
    if (backParticleGroupRefs.current[toIndex]) {
      gsap.set(backParticleGroupRefs.current[toIndex], { zIndex: 2 })
      tl.fromTo(
        backParticleGroupRefs.current[toIndex],
        { autoAlpha: 0, scale: 0.92 },
        { autoAlpha: 1, scale: 1, duration: 0.95, ease: 'power2.out' },
        0.34
      )
    }
    if (frontParticleGroupRefs.current[toIndex]) {
      gsap.set(frontParticleGroupRefs.current[toIndex], { zIndex: 2 })
      tl.fromTo(
        frontParticleGroupRefs.current[toIndex],
        { autoAlpha: 0, scale: 0.9 },
        { autoAlpha: 1, scale: 1, duration: 0.95, ease: 'power2.out' },
        0.42
      )
    }
  }, [activeIndex, prefersReducedMotion])

  // Touch swipe handlers (horizontal threshold without hijacking vertical scroll)
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return
    pointerStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      active: true,
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!pointerStartRef.current.active || e.changedTouches.length === 0) return
    const dx = e.changedTouches[0].clientX - pointerStartRef.current.x
    const dy = e.changedTouches[0].clientY - pointerStartRef.current.y
    pointerStartRef.current.active = false

    const HORIZONTAL_THRESHOLD = 48
    if (Math.abs(dx) > HORIZONTAL_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.4) {
      stepFragrance(dx < 0 ? 1 : -1)
    }
  }

  const renderParticleLayer = (layer: 'back' | 'front') => {
    const isBack = layer === 'back'
    const parallaxRef = isBack ? backParticleParallaxRef : frontParticleParallaxRef
    const groupRefs = isBack ? backParticleGroupRefs : frontParticleGroupRefs

    return (
      <div
        ref={parallaxRef}
        className={`pointer-events-none absolute inset-0 ${isBack ? 'z-10' : 'z-30'} overflow-hidden will-change-transform`}
        aria-hidden="true"
      >
        {FRAGRANCES.map((item, idx) => (
          <div
            key={`${item.id}-${layer}-particles`}
            ref={(el) => {
              groupRefs.current[idx] = el
            }}
            className="absolute inset-0"
          >
            {item.assets.particles
              .filter((p) => p.layer === layer)
              .map((p) => (
                <div
                  key={p.src}
                  data-particle-drift
                  data-drift-x={p.driftX}
                  data-drift-y={p.driftY}
                  data-drift-dur={p.driftDuration}
                  data-drift-rot={p.rotation ?? (isBack ? 2 : -3)}
                  className={`absolute will-change-transform ${p.className}`}
                  style={{ opacity: p.opacity }}
                >
                  <img
                    src={p.src}
                    alt=""
                    className="h-auto w-full object-contain"
                    decoding="async"
                  />
                </div>
              ))}
          </div>
        ))}
      </div>
    )
  }

  return (
    <section
      id="hero"
      ref={heroRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="NAYVE ORIGIN Hero Fragrance Showcase"
      className="relative flex h-[100dvh] min-h-[680px] w-full touch-pan-y flex-col justify-end overflow-hidden bg-[#090807] select-none"
    >
      {/* Layer 0: Crossfading 16:9 Atmospheric Backdrops */}
      <div
        ref={bgParallaxRef}
        className="pointer-events-none absolute -inset-4 z-0 will-change-transform"
        aria-hidden="true"
      >
        {FRAGRANCES.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              bgRefs.current[idx] = el
            }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src={item.assets.background}
              alt=""
              className="h-full w-full object-cover object-center"
              decoding="async"
            />
          </div>
        ))}
      </div>

      {/* Contrast Protection Scrims & Editorial Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_18%,rgba(9,8,7,0.72)_88%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#090807] via-[#090807]/68 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#090807]/82 via-[#090807]/25 to-transparent lg:w-[52%]" />
        <div className="film-grain absolute inset-0 opacity-45" />
      </div>

      {/* Layer 1: Atmospheric Back Particles (behind bottle with subtle blur) */}
      {renderParticleLayer('back')}

      {/* Layer 2: Centered Perfume Flacon Stage */}
      <div
        ref={bottleParallaxRef}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-60 pt-16 sm:pb-36 lg:pb-8 lg:pt-12 will-change-transform"
      >
        <div className="relative flex h-[38dvh] max-h-[340px] w-[260px] items-center justify-center sm:h-[52dvh] sm:max-h-[520px] sm:w-[360px] lg:h-[68dvh] lg:max-h-[650px] lg:w-[480px]">
          {/* Ambient glow behind bottle */}
          <div
            className="absolute left-1/2 top-1/2 h-[62%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
            style={{ backgroundColor: activeFragrance.palette.glow }}
            aria-hidden="true"
          />
          {/* Ground contact reflection shadow */}
          <div
            className="absolute bottom-[8%] left-1/2 h-8 w-[44%] -translate-x-1/2 rounded-full bg-black/75 blur-xl"
            aria-hidden="true"
          />

          {FRAGRANCES.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                bottleRefs.current[idx] = el
              }}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              aria-hidden={idx !== activeIndex}
            >
              <img
                src={item.assets.bottle}
                alt={`${item.name} Eau de Parfum bottle by NAYVE ORIGIN`}
                className="h-full w-auto max-w-full object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.68)]"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Layer 3: Foreground Atmospheric Particles (layered in front of bottle edges) */}
      {renderParticleLayer('front')}

      {/* Layer 4: Editorial Typography, Scent Notes & Controls */}
      <div className="relative z-40 mx-auto w-full max-w-[1440px] px-5 pb-7 sm:px-8 sm:pb-10 lg:px-12 lg:pb-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          {/* Left Editorial Identity */}
          <div
            ref={copyContainerRef}
            className="max-w-lg lg:max-w-[330px] xl:max-w-[440px] 2xl:max-w-lg"
          >
            <div
              data-hero-stagger
              className="mb-2.5 flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.26em] uppercase"
              style={{ color: activeFragrance.palette.accent }}
            >
              <span>
                {activeFragrance.indexLabel} / 0{FRAGRANCES.length}
              </span>
              <span className="h-px w-6 bg-current opacity-50" aria-hidden="true" />
              <span className="text-[#f5efe6]/75">{activeFragrance.family}</span>
            </div>

            <h1
              data-hero-stagger
              className="font-editorial text-4xl font-light tracking-[-0.02em] text-[#f5efe6] sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl lg:leading-[0.94]"
            >
              {activeFragrance.name}
            </h1>

            <p
              data-hero-stagger
              className="mt-3 max-w-md text-xs leading-relaxed text-[#f5efe6]/78 sm:text-sm"
            >
              {activeFragrance.description}
            </p>

            {/* Mobile compact scent summary */}
            <p
              data-hero-stagger
              className="mt-2.5 text-[11px] tracking-[0.06em] text-[#f5efe6]/62 lg:hidden"
            >
              {notesSummary.top} · {notesSummary.heart} · {notesSummary.base}
            </p>

            <div
              data-hero-stagger
              className="mt-5 flex flex-wrap items-center gap-4 sm:mt-6"
            >
              <button
                type="button"
                onClick={onDiscoverFragrance}
                aria-label={`Discover ${activeFragrance.name} olfactory pyramid`}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all duration-300 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                style={{
                  backgroundColor: activeFragrance.palette.primary,
                  color: activeFragrance.palette.textOnAccent,
                }}
              >
                <span>Discover Fragrance</span>
                <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              {/* Mobile inline Prev/Next */}
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => stepFragrance(-1)}
                  aria-label="Previous fragrance"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#f5efe6] backdrop-blur-sm transition-colors hover:border-white/50"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFragrance(1)}
                  aria-label="Next fragrance"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#f5efe6] backdrop-blur-sm transition-colors hover:border-white/50"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Scent Notes Summary & Desktop Navigation Controls */}
          <div
            ref={notesPanelRef}
            className="flex flex-col items-start gap-6 lg:max-w-[310px] lg:items-end lg:text-right xl:max-w-sm"
          >
            <div
              data-hero-stagger
              className="hidden space-y-2.5 border-r border-white/15 pr-5 lg:block"
              style={{ borderColor: `${activeFragrance.palette.primary}4D` }}
            >
              <div className="text-[10px] font-medium tracking-[0.25em] text-[#f5efe6]/48 uppercase">
                {activeFragrance.concentration}
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="text-[#f5efe6]/85">
                  <span className="mr-2 text-[10px] tracking-[0.2em] text-[#f5efe6]/45 uppercase">
                    Top
                  </span>
                  {notesSummary.top}
                </p>
                <p className="text-[#f5efe6]/85">
                  <span className="mr-2 text-[10px] tracking-[0.2em] text-[#f5efe6]/45 uppercase">
                    Heart
                  </span>
                  {notesSummary.heart}
                </p>
                <p className="text-[#f5efe6]/85">
                  <span className="mr-2 text-[10px] tracking-[0.2em] text-[#f5efe6]/45 uppercase">
                    Base
                  </span>
                  {notesSummary.base}
                </p>
              </div>
            </div>

            {/* Interactive Collection Selector + Prev/Next Controls */}
            <div className="flex w-full items-center justify-between gap-5 lg:w-auto lg:justify-end">
              {/* Index pills */}
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Select fragrance"
              >
                {FRAGRANCES.map((item, idx) => {
                  const selected = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Select ${item.name}`}
                      onClick={() => onSelectIndex(idx)}
                      className={`group flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[10px] tracking-[0.22em] uppercase transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/70 ${
                        selected
                          ? 'bg-white/12 text-[#f5efe6]'
                          : 'text-[#f5efe6]/48 hover:text-[#f5efe6]/85'
                      }`}
                    >
                      <span
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          selected ? 'w-5' : 'w-1.5 bg-white/30 group-hover:bg-white/60'
                        }`}
                        style={
                          selected
                            ? { backgroundColor: activeFragrance.palette.primary }
                            : undefined
                        }
                      />
                      <span>{item.indexLabel}</span>
                    </button>
                  )
                })}
              </div>

              {/* Desktop Arrow Buttons */}
              <div className="hidden items-center gap-2.5 lg:flex">
                <button
                  type="button"
                  onClick={() => stepFragrance(-1)}
                  aria-label="Previous fragrance"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#f5efe6] backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-white/55 hover:bg-white/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFragrance(1)}
                  aria-label="Next fragrance"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#f5efe6] backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-white/55 hover:bg-white/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
