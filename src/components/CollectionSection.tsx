import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'
import { FRAGRANCES, getNotesSummary, type Fragrance } from '../data/fragrances'

interface CollectionSectionProps {
  activeIndex: number
  onSelectAndScrollHero: (index: number) => void
  prefersReducedMotion: boolean
}

export function CollectionSection({
  activeIndex,
  onSelectAndScrollHero,
  prefersReducedMotion,
}: CollectionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const activeFragrance: Fragrance = FRAGRANCES[activeIndex]

  useGSAP(
    () => {
      if (prefersReducedMotion) return
      const tiles = gsap.utils.toArray<HTMLElement>('[data-collection-tile]')
      if (tiles.length === 0) return

      gsap.fromTo(
        tiles,
        { y: 36, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      )
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  )

  return (
    <section
      id="collection"
      ref={sectionRef}
      aria-labelledby="collection-heading"
      className="relative border-t border-white/10 bg-[#090807] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Section Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p
              className="mb-3 text-[11px] font-medium tracking-[0.28em] uppercase transition-colors duration-500"
              style={{ color: activeFragrance.palette.accent }}
            >
              The Triptych Collection
            </p>
            <h2
              id="collection-heading"
              className="font-editorial text-4xl font-light tracking-[-0.01em] text-[#f5efe6] sm:text-5xl lg:text-6xl"
            >
              Three Olfactory Worlds
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#f5efe6]/68 sm:text-sm">
            Each creation is formulated as a high-concentration extrait, balanced around tension
            between luminous botanical clarity and deep mineral shadow. Select any composition to
            enter its stage.
          </p>
        </div>

        {/* 3-Column Symmetrical Editorial Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
          {FRAGRANCES.map((item, idx) => {
            const isActive = idx === activeIndex
            const summary = getNotesSummary(item)
            return (
              <article
                key={item.id}
                data-collection-tile
                className="group relative flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectAndScrollHero(idx)}
                  aria-label={`Activate ${item.name} showcase`}
                  aria-pressed={isActive}
                  className="flex h-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-white/75"
                >
                  {/* Visual Architectural Frame */}
                  <div
                    className="relative aspect-[4/5] w-full overflow-hidden border transition-colors duration-500"
                    style={{
                      backgroundColor: item.palette.bgTint,
                      borderColor: isActive
                        ? item.palette.primary
                        : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    {/* Subtle moody background preview */}
                    <img
                      src={item.assets.background}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-65"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40"
                      aria-hidden="true"
                    />

                    {/* Ambient Glow */}
                    <div
                      className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        backgroundColor: item.palette.glow,
                        opacity: isActive ? 0.9 : 0.45,
                      }}
                      aria-hidden="true"
                    />

                    {/* Top metadata strip */}
                    <div className="relative z-10 flex items-center justify-between p-5">
                      <span
                        className="text-[11px] font-medium tracking-[0.26em] uppercase"
                        style={{ color: item.palette.accent }}
                      >
                        {item.indexLabel}
                      </span>
                      <span className="text-[10px] tracking-[0.2em] text-[#f5efe6]/65 uppercase">
                        {isActive ? 'Currently Active' : item.concentration.split('·')[0]}
                      </span>
                    </div>

                    {/* Centered Bottle */}
                    <div className="relative z-10 flex h-[70%] w-full items-center justify-center px-8">
                      <img
                        src={item.assets.bottle}
                        alt={`${item.name} perfume bottle`}
                        loading="lazy"
                        className="h-full w-auto object-contain transition-transform duration-700 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* Bottom Poetic Excerpt */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-5">
                      <p className="font-editorial text-sm italic text-[#f5efe6]/78">
                        “{item.poeticExcerpt}”
                      </p>
                    </div>
                  </div>

                  {/* Editorial Details Below Frame */}
                  <div className="flex flex-1 flex-col justify-between pt-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-editorial text-2xl font-normal tracking-wide text-[#f5efe6] transition-colors group-hover:text-white sm:text-3xl">
                          {item.name}
                        </h3>
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-medium tracking-[0.22em] uppercase transition-transform duration-300 group-hover:translate-x-0.5"
                          style={{ color: item.palette.accent }}
                        >
                          View
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] tracking-[0.2em] text-[#f5efe6]/52 uppercase">
                        {item.family}
                      </p>
                    </div>

                    <div className="mt-4 space-y-1 border-t border-white/10 pt-3.5 text-xs text-[#f5efe6]/72">
                      <p>
                        <span className="text-[#f5efe6]/42">Top — </span>
                        {summary.top}
                      </p>
                      <p>
                        <span className="text-[#f5efe6]/42">Heart — </span>
                        {summary.heart}
                      </p>
                      <p>
                        <span className="text-[#f5efe6]/42">Base — </span>
                        {summary.base}
                      </p>
                    </div>
                  </div>
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
