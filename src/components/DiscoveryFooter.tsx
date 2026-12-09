import { ArrowUpRight } from 'lucide-react'
import { FRAGRANCES, type Fragrance } from '../data/fragrances'
import type { DiscoveryMode } from './DiscoveryModal'

interface DiscoveryFooterProps {
  activeFragrance: Fragrance
  onOpenModal: (mode: DiscoveryMode) => void
  onNavigate: (sectionId: string) => void
  onSelectAndScrollHero: (index: number) => void
}

export function DiscoveryFooter({
  activeFragrance,
  onOpenModal,
  onNavigate,
  onSelectAndScrollHero,
}: DiscoveryFooterProps) {
  return (
    <footer
      id="discover"
      className="relative overflow-hidden border-t border-white/10 bg-[#090807] pt-24 pb-12 sm:pt-32"
    >
      {/* Subtle atmospheric glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: activeFragrance.palette.glow }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Final Discovery CTA */}
        <div className="border-b border-white/10 pb-20 text-center sm:pb-24">
          <p
            className="text-[11px] font-medium tracking-[0.28em] uppercase transition-colors duration-500"
            style={{ color: activeFragrance.palette.accent }}
          >
            Experience On Skin
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl font-editorial text-4xl font-light leading-[1.06] text-[#f5efe6] sm:text-6xl lg:text-7xl">
            Enter the First Chapter of{' '}
            <span className="italic">NAYVE ORIGIN</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-xs leading-relaxed text-[#f5efe6]/68 sm:text-sm">
            Explore the debut trio from the privacy of your dressing table or reserve an unhurried
            scenting consultation at our salon.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenModal('discovery-set')}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full px-7 py-3.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all duration-300 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              style={{
                backgroundColor: activeFragrance.palette.primary,
                color: activeFragrance.palette.textOnAccent,
              }}
            >
              <span>Request Discovery Set</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onOpenModal('private-scenting')}
              className="cursor-pointer rounded-full border border-white/25 bg-white/[0.03] px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] text-[#f5efe6] uppercase transition-all duration-300 hover:border-white/55 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              Book Private Scenting
            </button>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="grid grid-cols-1 gap-10 pt-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/logo.png"
                alt="NAYVE ORIGIN monogram seal"
                loading="lazy"
                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/20"
              />
              <p className="font-editorial text-2xl font-normal tracking-[0.24em] text-[#f5efe6] uppercase">
                NAYVE ORIGIN
              </p>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#f5efe6]/52">
              Haute Parfumerie · Editorial Olfactory Showcase. Formulated in small batches for
              intimate, lasting sillage.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 md:col-span-4">
            {[
              { label: 'Hero', id: 'hero' },
              { label: 'Collection', id: 'collection' },
              { label: 'Notes', id: 'notes' },
              { label: 'Our Story', id: 'story' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="cursor-pointer text-[11px] tracking-[0.2em] text-[#f5efe6]/62 uppercase transition-colors hover:text-[#f5efe6]"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-3 md:justify-end">
            {FRAGRANCES.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectAndScrollHero(idx)}
                className="cursor-pointer text-[10px] tracking-[0.18em] text-[#f5efe6]/52 uppercase transition-colors hover:text-[#f5efe6]"
              >
                {f.indexLabel} {f.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-[10px] tracking-[0.18em] text-[#f5efe6]/38 uppercase sm:flex-row">
          <span>© 2026 NAYVE ORIGIN. All Rights Reserved.</span>
          <span>Interactive Showcase · Demo Edition</span>
        </div>
      </div>
    </footer>
  )
}
