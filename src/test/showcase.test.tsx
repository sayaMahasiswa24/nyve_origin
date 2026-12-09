import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FRAGRANCES, getNotesSummary } from '../data/fragrances'
import { HeroShowcase } from '../components/HeroShowcase'
import { DiscoveryModal } from '../components/DiscoveryModal'

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})

afterEach(() => {
  cleanup()
})

describe('FRAGRANCES data helpers', () => {
  it('derives notesSummary cleanly from pyramid tiers', () => {
    for (const f of FRAGRANCES) {
      const summary = getNotesSummary(f)
      expect(summary.top).toBe(f.pyramid[0].notes.join(', '))
      expect(summary.heart).toBe(f.pyramid[1].notes.join(', '))
      expect(summary.base).toBe(f.pyramid[2].notes.join(', '))
    }
  })
})

describe('HeroShowcase rapid switching, keyboard, and touch swipe', () => {
  function HeroHarness({ isModalOpen = false }: { isModalOpen?: boolean }) {
    const [activeIndex, setActiveIndex] = useState(0)
    return (
      <HeroShowcase
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        onDiscoverFragrance={vi.fn()}
        isModalOpen={isModalOpen}
        prefersReducedMotion={true}
      />
    )
  }

  it('handles rapid multi-click transitions without leaving stale slides active', async () => {
    render(<HeroHarness />)

    const nextButtons = screen.getAllByRole('button', { name: 'Next fragrance' })
    fireEvent.click(nextButtons[0])
    fireEvent.click(nextButtons[0])

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Velvet Noir')

    const bottles = screen.getAllByAltText(/Eau de Parfum bottle by NAYVE ORIGIN/i)
    expect(bottles[0].parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(bottles[1].parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(bottles[2].parentElement).toHaveAttribute('aria-hidden', 'false')

    await waitFor(() => {
      expect(bottles[0].parentElement).toHaveStyle({ opacity: '0' })
      expect(bottles[1].parentElement).toHaveStyle({ opacity: '0' })
      expect(bottles[2].parentElement).toHaveStyle({ opacity: '1' })
    })
  })

  it('navigates with ArrowRight/ArrowLeft only when modal is closed', () => {
    const { rerender } = render(<HeroHarness isModalOpen={false} />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bergamot Royale')

    rerender(<HeroHarness isModalOpen={true} />)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bergamot Royale')
  })

  it('triggers swipe only for clear horizontal gestures and preserves vertical scroll', () => {
    const onSelectIndex = vi.fn()
    render(
      <HeroShowcase
        activeIndex={0}
        onSelectIndex={onSelectIndex}
        onDiscoverFragrance={vi.fn()}
        isModalOpen={false}
        prefersReducedMotion={true}
      />
    )

    const hero = screen.getByRole('region', { name: /Hero Fragrance Showcase/i })

    // Vertical scroll gesture must not trigger slide change
    fireEvent.touchStart(hero, { touches: [{ clientX: 150, clientY: 300 }] })
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 170, clientY: 160 }] })
    expect(onSelectIndex).not.toHaveBeenCalled()

    // Diagonal scroll-heavy gesture must not trigger slide change
    fireEvent.touchStart(hero, { touches: [{ clientX: 150, clientY: 300 }] })
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 210, clientY: 220 }] })
    expect(onSelectIndex).not.toHaveBeenCalled()

    // Deliberate horizontal left swipe advances to index 1
    fireEvent.touchStart(hero, { touches: [{ clientX: 240, clientY: 300 }] })
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 150, clientY: 308 }] })
    expect(onSelectIndex).toHaveBeenCalledWith(1)
  })
})

describe('DiscoveryModal focus trap, Escape close, and demo submit', () => {
  function ModalHarness() {
    const [open, setOpen] = useState(false)
    const [mode, setMode] = useState<'discovery-set' | 'private-scenting'>('discovery-set')
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open Modal
        </button>
        <DiscoveryModal
          isOpen={open}
          mode={mode}
          activeFragrance={FRAGRANCES[0]}
          onClose={() => setOpen(false)}
          onChangeMode={setMode}
        />
      </>
    )
  }

  it('moves focus in, traps Tab wrapping, submits demo form, and restores focus on Escape', () => {
    render(<ModalHarness />)

    const opener = screen.getByRole('button', { name: 'Open Modal' })
    opener.focus()
    fireEvent.click(opener)

    const closeBtn = screen.getByRole('button', { name: 'Close discovery dialog' })
    expect(document.activeElement).toBe(closeBtn)

    // Shift+Tab from first element wraps to the submit button (last element in dialog)
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    const submitBtn = screen.getByRole('button', { name: 'Confirm Preview Request' })
    expect(document.activeElement).toBe(submitBtn)

    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Aria' } })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'aria@example.com' },
    })
    fireEvent.click(submitBtn)

    expect(screen.getByText('Thank You, Aria')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(opener)
  })
})
