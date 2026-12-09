import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { Fragrance } from '../data/fragrances'

interface BrandStorySectionProps {
  activeFragrance: Fragrance
  prefersReducedMotion: boolean
}

const ATELIER_PILLARS = [
  { label: 'Concentration', value: '28% – 36% Extrait' },
  { label: 'Maceration', value: '90 Days in Darkened Glass' },
  { label: 'Extraction', value: 'Wild-Harvested Botanicals & Resin' },
]

export function BrandStorySection({
  activeFragrance,
  prefersReducedMotion,
}: BrandStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const imageWrapRef = useRef<HTMLDivElement>(null)
  const imageElRef = useRef<HTMLImageElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion) return

      const copyNodes = gsap.utils.toArray<HTMLElement>('[data-story-reveal]')
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      })

      if (imageWrapRef.current) {
        tl.fromTo(
          imageWrapRef.current,
          { clipPath: 'inset(12% 0% 12% 0%)', autoAlpha: 0.25 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            autoAlpha: 1,
            duration: 1.2,
            ease: 'power3.out',
          },
          0
        )
      }

      if (imageElRef.current) {
        tl.fromTo(
          imageElRef.current,
          { scale: 1.12 },
          { scale: 1, duration: 1.4, ease: 'power2.out' },
          0
        )
      }

      if (copyNodes.length > 0) {
        tl.fromTo(
          copyNodes,
          { y: 26, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: 'power3.out',
          },
          0.18
        )
      }
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  )

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="relative border-t border-white/10 bg-[#090807] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Atelier Visual */}
          <div className="lg:col-span-6">
            <div
              ref={imageWrapRef}
              className="relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#120e0b]"
            >
              <img
                ref={imageElRef}
                src="/assets/story-atelier.webp"
                alt="NAYVE ORIGIN perfumer workbench with raw saffron, amber resin, sliced dried bergamot, charred oud, and apothecary glass vials"
                loading="lazy"
                className="h-full w-full object-cover object-center will-change-transform"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
                aria-hidden="true"
              />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between border-t border-white/15 pt-4 text-[10px] font-medium tracking-[0.24em] text-[#f5efe6]/75 uppercase">
                <span>Atelier Composition</span>
                <span>Batch N° 01–03</span>
              </div>
            </div>
          </div>

          {/* Editorial Brand Narrative */}
          <div className="lg:col-span-6">
            <p
              data-story-reveal
              className="mb-3 text-[11px] font-medium tracking-[0.28em] uppercase transition-colors duration-500"
              style={{ color: activeFragrance.palette.accent }}
            >
              Our Story · The Origin Philosophy
            </p>
            <h2
              id="story-heading"
              data-story-reveal
              className="font-editorial text-4xl font-light leading-[1.06] tracking-[-0.01em] text-[#f5efe6] sm:text-5xl lg:text-6xl"
            >
              Sculpted in Light, Resin, and Quiet Restraint.
            </h2>

            <div
              data-story-reveal
              className="mt-8 space-y-5 text-sm leading-relaxed text-[#f5efe6]/75 sm:text-base"
            >
              <p>
                <strong className="font-medium text-[#f5efe6]">NAYVE ORIGIN</strong> was founded on
                a deliberate refusal: to strip haute parfumerie of spectacle until only raw material
                and atmosphere remain. Every formula begins not with a trend, but with a physical
                moment — embers cooling inside volcanic stone, sunlit dew clinging to Calabrian
                leaves, or night silk warming against skin.
              </p>
              <p>
                Working in micro-batches macerated over ninety days in darkened glass, we balance
                high-grade natural absolutes with disciplined architectural structure. The result is
                a debut triptych designed to linger intimately rather than announce itself from
                across a room.
              </p>
            </div>

            {/* Atelier Specification Strip */}
            <dl
              data-story-reveal
              className="mt-10 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3"
            >
              {ATELIER_PILLARS.map((pillar) => (
                <div key={pillar.label}>
                  <dt className="text-[10px] font-medium tracking-[0.24em] text-[#f5efe6]/45 uppercase">
                    {pillar.label}
                  </dt>
                  <dd className="mt-1.5 font-editorial text-lg text-[#f5efe6]">
                    {pillar.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
