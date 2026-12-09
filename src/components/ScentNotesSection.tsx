import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { FRAGRANCES, type Fragrance } from '../data/fragrances'

interface ScentNotesSectionProps {
  activeIndex: number
  onSelectIndex: (index: number) => void
  prefersReducedMotion: boolean
}

export function ScentNotesSection({
  activeIndex,
  onSelectIndex,
  prefersReducedMotion,
}: ScentNotesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const hasEnteredRef = useRef(false)
  const activeFragrance: Fragrance = FRAGRANCES[activeIndex]

  useGSAP(
    () => {
      if (prefersReducedMotion) return

      const tiers = gsap.utils.toArray<HTMLElement>('[data-note-tier]')
      const spine = sectionRef.current?.querySelector('[data-pyramid-spine]')

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
          onEnter: () => {
            hasEnteredRef.current = true
          },
        },
      })

      if (spine) {
        tl.fromTo(
          spine,
          { scaleY: 0, transformOrigin: 'top center' },
          { scaleY: 1, duration: 0.9, ease: 'power2.out' },
          0
        )
      }

      if (tiers.length > 0) {
        tl.fromTo(
          tiers,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            stagger: 0.16,
            ease: 'power3.out',
          },
          0.1
        )
      }
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  )

  useEffect(() => {
    if (prefersReducedMotion || !hasEnteredRef.current) return
    const tiers = sectionRef.current?.querySelectorAll('[data-note-tier]')
    if (!tiers || tiers.length === 0) return
    gsap.fromTo(
      tiers,
      { y: 12, autoAlpha: 0.35 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
        overwrite: 'auto',
      }
    )
  }, [activeIndex, prefersReducedMotion])

  return (
    <section
      id="notes"
      ref={sectionRef}
      aria-labelledby="notes-heading"
      className="relative overflow-hidden border-t border-white/10 py-24 transition-colors duration-700 sm:py-32"
      style={{ backgroundColor: activeFragrance.palette.bgTint }}
    >
      {/* Ambient radial light matching active fragrance */}
      <div
        className="pointer-events-none absolute right-[-12%] top-[10%] h-[420px] w-[420px] rounded-full opacity-40 blur-[120px] transition-colors duration-700"
        style={{ backgroundColor: activeFragrance.palette.glow }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header + Live Variant Switcher */}
        <div className="mb-16 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p
              className="mb-3 text-[11px] font-medium tracking-[0.28em] uppercase transition-colors duration-500"
              style={{ color: activeFragrance.palette.accent }}
            >
              Olfactory Architecture · {activeFragrance.indexLabel}
            </p>
            <h2
              id="notes-heading"
              className="font-editorial text-4xl font-light tracking-[-0.01em] text-[#f5efe6] sm:text-5xl lg:text-6xl"
            >
              Scent Notes — <span className="italic">{activeFragrance.name}</span>
            </h2>
          </div>

          {/* Synchronized variant switcher */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Inspect olfactory pyramid by fragrance"
          >
            {FRAGRANCES.map((item, idx) => {
              const selected = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectIndex(idx)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/75 ${
                    selected
                      ? 'text-[#090807]'
                      : 'border-white/15 bg-black/25 text-[#f5efe6]/70 hover:border-white/35 hover:text-[#f5efe6]'
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: item.palette.primary,
                          borderColor: item.palette.primary,
                        }
                      : undefined
                  }
                >
                  {item.indexLabel} · {item.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Olfactory Pyramid Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Flacon Visual Reference */}
          <div className="relative flex flex-col items-center justify-center border border-white/10 bg-black/25 px-8 py-12 lg:col-span-4">
            <span className="mb-4 text-[10px] font-medium tracking-[0.26em] text-[#f5efe6]/50 uppercase">
              {activeFragrance.concentration}
            </span>
            <div className="relative flex h-[320px] w-full items-center justify-center sm:h-[380px]">
              <div
                className="absolute h-44 w-44 rounded-full blur-3xl transition-colors duration-700"
                style={{ backgroundColor: activeFragrance.palette.glow }}
                aria-hidden="true"
              />
              <img
                src={activeFragrance.assets.bottle}
                alt={`${activeFragrance.name} flacon`}
                loading="lazy"
                className="relative z-10 h-full w-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.65)]"
              />
            </div>
            <p className="mt-6 max-w-xs text-center font-editorial text-lg italic text-[#f5efe6]/85">
              “{activeFragrance.tagline}”
            </p>
          </div>

          {/* Right Pyramid Progression: Top -> Heart -> Base */}
          <div className="relative lg:col-span-8 lg:pl-8">
            {/* Vertical editorial timeline axis */}
            <div
              data-pyramid-spine
              className="absolute bottom-6 left-4 top-6 hidden w-px sm:block"
              style={{
                background: `linear-gradient(to bottom, ${activeFragrance.palette.accent}, rgba(255,255,255,0.12))`,
              }}
              aria-hidden="true"
            />

            <div className="space-y-6">
              {activeFragrance.pyramid.map((tier, tierIdx) => (
                <div
                  key={tier.label}
                  data-note-tier
                  className="relative border border-white/10 bg-white/[0.02] p-6 transition-colors duration-500 hover:border-white/25 sm:ml-10 sm:p-8"
                >
                  {/* Node marker on vertical axis */}
                  <span
                    className="absolute -left-[31px] top-9 hidden h-3 w-3 rounded-full border-2 border-[#090807] sm:block"
                    style={{ backgroundColor: activeFragrance.palette.accent }}
                    aria-hidden="true"
                  />

                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <span
                        className="text-[11px] font-medium tracking-[0.26em] uppercase"
                        style={{ color: activeFragrance.palette.accent }}
                      >
                        0{tierIdx + 1} · {tier.label}
                      </span>
                      <span className="h-px w-5 bg-white/20" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.18em] text-[#f5efe6]/55 uppercase">
                        {tier.subtitle}
                      </span>
                    </div>
                    <span className="text-[10px] font-medium tracking-[0.22em] text-[#f5efe6]/50 uppercase">
                      Volatility · {tier.longevity}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {tier.notes.map((note) => (
                      <span
                        key={note}
                        className="border border-white/15 bg-black/35 px-4 py-1.5 font-editorial text-xl tracking-wide text-[#f5efe6] sm:text-2xl"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 max-w-2xl text-xs leading-relaxed text-[#f5efe6]/72 sm:text-sm">
                    {tier.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
