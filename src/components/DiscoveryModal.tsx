import { useEffect, useRef, useState } from 'react'
import { X, Check, Sparkles } from 'lucide-react'
import { FRAGRANCES, type Fragrance } from '../data/fragrances'

export type DiscoveryMode = 'discovery-set' | 'private-scenting'

interface DiscoveryModalProps {
  isOpen: boolean
  mode: DiscoveryMode
  activeFragrance: Fragrance
  onClose: () => void
  onChangeMode: (mode: DiscoveryMode) => void
}

export function DiscoveryModal({
  isOpen,
  mode,
  activeFragrance,
  onClose,
  onChangeMode,
}: DiscoveryModalProps) {
  const [selectedFocus, setSelectedFocus] = useState<string>(activeFragrance.name)
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [cityOrDate, setCityOrDate] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen) {
      setSelectedFocus(
        mode === 'discovery-set' ? 'Complete Triptych (3 × 2ml)' : activeFragrance.name
      )
      setSubmitted(false)
    }
  }, [isOpen, mode, activeFragrance.name])

  useEffect(() => {
    if (!isOpen) return
    const previousFocus = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/80 px-4 py-4 backdrop-blur-md sm:items-center sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border border-white/15 bg-[#0e0c0a] p-6 text-[#f5efe6] shadow-2xl sm:max-h-[calc(100dvh-4rem)] sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close discovery dialog"
          className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#f5efe6]/70 transition-colors hover:border-white/40 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Mode Tabs */}
        <div className="mb-6 flex gap-2 border-b border-white/10 pb-4 pr-10">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              onChangeMode('discovery-set')
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase transition-colors ${
              mode === 'discovery-set'
                ? 'bg-white/15 text-white'
                : 'text-[#f5efe6]/55 hover:text-[#f5efe6]'
            }`}
          >
            Discovery Set
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              onChangeMode('private-scenting')
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase transition-colors ${
              mode === 'private-scenting'
                ? 'bg-white/15 text-white'
                : 'text-[#f5efe6]/55 hover:text-[#f5efe6]'
            }`}
          >
            Private Scenting
          </button>
        </div>

        {!submitted ? (
          <>
            <p
              className="text-[10px] font-medium tracking-[0.26em] uppercase"
              style={{ color: activeFragrance.palette.accent }}
            >
              NAYVE ORIGIN · Atelier Invitation (Demo)
            </p>
            <h2
              id="discovery-modal-title"
              className="mt-2 font-editorial text-3xl font-light text-[#f5efe6] sm:text-4xl"
            >
              {mode === 'discovery-set'
                ? 'Request Discovery Coffret'
                : 'Book Private Scenting'}
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-[#f5efe6]/68 sm:text-sm">
              {mode === 'discovery-set'
                ? 'Preview the triptych on skin with three 2ml hand-poured glass atomizers housed in a mineral linen box.'
                : 'Reserve an intimate one-on-one olfactory session guided through raw absolutes and macerated extraits.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <fieldset>
                <legend className="mb-2 block text-[10px] font-medium tracking-[0.22em] text-[#f5efe6]/55 uppercase">
                  Olfactory Focus
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Complete Triptych (3 × 2ml)',
                    ...FRAGRANCES.map((f) => f.name),
                  ].map((option) => {
                    const active = selectedFocus === option
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedFocus(option)}
                        className={`cursor-pointer border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-white/10 text-white'
                            : 'border-white/10 text-[#f5efe6]/60 hover:border-white/25'
                        }`}
                        style={
                          active
                            ? { borderColor: activeFragrance.palette.primary }
                            : undefined
                        }
                      >
                        {option}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="guest-name"
                    className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#f5efe6]/55 uppercase"
                  >
                    Full Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Aria Vane"
                    className="w-full border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#f5efe6] placeholder:text-[#f5efe6]/30 focus:border-white/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guest-email"
                    className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#f5efe6]/55 uppercase"
                  >
                    Email Address
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="aria@atelier.com"
                    className="w-full border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#f5efe6] placeholder:text-[#f5efe6]/30 focus:border-white/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guest-preference"
                  className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#f5efe6]/55 uppercase"
                >
                  {mode === 'discovery-set' ? 'Destination City' : 'Preferred Salon & Date'}
                </label>
                <input
                  id="guest-preference"
                  type="text"
                  value={cityOrDate}
                  onChange={(e) => setCityOrDate(e.target.value)}
                  placeholder={
                    mode === 'discovery-set'
                      ? 'Paris / Jakarta / Tokyo'
                      : 'Private Salon · Weekend Afternoon'
                  }
                  className="w-full border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#f5efe6] placeholder:text-[#f5efe6]/30 focus:border-white/50 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <span className="text-[10px] tracking-[0.14em] text-[#f5efe6]/42 uppercase">
                  Showcase Preview · No Charge
                </span>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all hover:brightness-110"
                  style={{
                    backgroundColor: activeFragrance.palette.primary,
                    color: activeFragrance.palette.textOnAccent,
                  }}
                >
                  {mode === 'discovery-set' ? 'Confirm Preview Request' : 'Confirm Request'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="py-6 text-center">
            <div
              className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border"
              style={{
                borderColor: activeFragrance.palette.primary,
                backgroundColor: activeFragrance.palette.accentSoft,
              }}
            >
              <Check className="h-5 w-5" style={{ color: activeFragrance.palette.accent }} />
            </div>
            <p
              className="text-[10px] font-medium tracking-[0.26em] uppercase"
              style={{ color: activeFragrance.palette.accent }}
            >
              Invitation Recorded (Demo Mode)
            </p>
            <h3 className="mt-2 font-editorial text-3xl font-light text-[#f5efe6]">
              Thank You, {guestName || 'Guest'}
            </h3>
            <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-[#f5efe6]/70">
              Your {mode === 'discovery-set' ? 'discovery coffret preview' : 'private scenting'} note
              for <span className="text-[#f5efe6]">{selectedFocus}</span> has been staged in this
              interactive showcase. No real transaction or external submission was made.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Sparkles className="h-3.5 w-3.5 text-[#f5efe6]/40" aria-hidden="true" />
              <span className="text-[10px] tracking-[0.2em] text-[#f5efe6]/45 uppercase">
                NAYVE ORIGIN · {activeFragrance.name} Edition
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 cursor-pointer rounded-full border border-white/25 px-7 py-2.5 text-[11px] font-medium tracking-[0.22em] text-[#f5efe6] uppercase transition-colors hover:border-white/55"
            >
              Return to Showcase
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
