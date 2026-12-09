export interface ScentTier {
  label: 'Top Notes' | 'Heart Notes' | 'Base Notes'
  subtitle: string
  longevity: string
  notes: string[]
  description: string
}

export interface ParticleAsset {
  src: string
  layer: 'back' | 'front'
  className: string
  opacity: number
  driftX: number
  driftY: number
  driftDuration: number
  rotation?: number
}

export interface Fragrance {
  id: 'burnt-gold' | 'bergamot-royale' | 'velvet-noir'
  indexLabel: string
  name: string
  family: string
  concentration: string
  tagline: string
  description: string
  poeticExcerpt: string
  palette: {
    primary: string
    accent: string
    accentSoft: string
    bgTint: string
    glow: string
    textOnAccent: string
  }
  assets: {
    bottle: string
    background: string
    particles: ParticleAsset[]
  }
  pyramid: ScentTier[]
}

export function getNotesSummary(fragrance: Fragrance) {
  return {
    top: fragrance.pyramid[0]?.notes.join(', ') ?? '',
    heart: fragrance.pyramid[1]?.notes.join(', ') ?? '',
    base: fragrance.pyramid[2]?.notes.join(', ') ?? '',
  }
}

export const FRAGRANCES: Fragrance[] = [
  {
    id: 'burnt-gold',
    indexLabel: '01',
    name: 'Burnt Gold',
    family: 'Smoked Amber · Resin',
    concentration: 'Extrait de Parfum · 34%',
    tagline: 'Molten saffron and blackened oud suspended in warm obsidian smoke.',
    description:
      'An intimate chiaroscuro of scorched ambergris, crimson saffron threads, and smoldering labdanum resin — luminous yet untamed against midnight stone.',
    poeticExcerpt:
      'Captured at the exact temperature where golden resin turns to smoke.',
    palette: {
      primary: '#C8964E',
      accent: '#E2B46D',
      accentSoft: 'rgba(200, 150, 78, 0.16)',
      bgTint: '#110C07',
      glow: 'rgba(214, 148, 63, 0.34)',
      textOnAccent: '#0B0805',
    },
    assets: {
      bottle: '/assets/bottles/01-burnt-gold.png',
      background: '/assets/backgrounds/01-burnt-gold.webp',
      particles: [
        {
          src: '/assets/particles/gold-smoke.png',
          layer: 'back',
          className:
            'top-[12%] left-[10%] w-[56vw] max-w-[540px] blur-[2px] mix-blend-screen',
          opacity: 0.55,
          driftX: 16,
          driftY: -12,
          driftDuration: 9,
          rotation: -4,
        },
        {
          src: '/assets/particles/gold-ember.png',
          layer: 'front',
          className:
            'bottom-[8%] right-[8%] w-[44vw] max-w-[420px] mix-blend-screen',
          opacity: 0.78,
          driftX: -14,
          driftY: -18,
          driftDuration: 7.5,
          rotation: 3,
        },
      ],
    },
    pyramid: [
      {
        label: 'Top Notes',
        subtitle: 'Volatile Ignition',
        longevity: '0 – 30 Min',
        notes: ['Saffron', 'Black Pepper'],
        description:
          'Dry Kashmiri saffron strands collide with freshly crushed Madagascar black pepper for a heated metallic spark.',
      },
      {
        label: 'Heart Notes',
        subtitle: 'Molten Core',
        longevity: '30 Min – 5 Hrs',
        notes: ['Burnt Amber', 'Labdanum'],
        description:
          'Caramelized Spanish cistus labdanum melts into fossilized amber, radiating slow chiaroscuro warmth on skin.',
      },
      {
        label: 'Base Notes',
        subtitle: 'Enduring Sillage',
        longevity: '5 – 14 Hrs',
        notes: ['Smoked Oud', 'Sandalwood'],
        description:
          'Charred Assam agarwood and creamy aged Mysore sandalwood linger like warm embers inside black wool.',
      },
    ],
  },
  {
    id: 'bergamot-royale',
    indexLabel: '02',
    name: 'Bergamot Royale',
    family: 'Luminous Citrus · Tea',
    concentration: 'Extrait de Parfum · 28%',
    tagline: 'First morning light cutting through dewy Calabrian citrus groves.',
    description:
      'Sun-warmed bergamot rind misted over steeped white tea leaves, bitter neroli blossoms, and crisp highland vetiver grounded by mineral cedar.',
    poeticExcerpt:
      'Morning dew distilled before the Mediterranean heat rises.',
    palette: {
      primary: '#D4BC8B',
      accent: '#E9D6A9',
      accentSoft: 'rgba(212, 188, 139, 0.16)',
      bgTint: '#0A100D',
      glow: 'rgba(205, 188, 128, 0.28)',
      textOnAccent: '#090E0B',
    },
    assets: {
      bottle: '/assets/bottles/02-bergamot-royale.png',
      background: '/assets/backgrounds/02-bergamot-royale.webp',
      particles: [
        {
          src: '/assets/particles/citrus-mist.png',
          layer: 'back',
          className:
            'top-[10%] right-[12%] w-[52vw] max-w-[500px] blur-[2px] mix-blend-screen',
          opacity: 0.62,
          driftX: -14,
          driftY: 10,
          driftDuration: 8.5,
          rotation: 2,
        },
        {
          src: '/assets/particles/bergamot-leaf.png',
          layer: 'front',
          className:
            'bottom-[14%] left-[8%] w-[34vw] max-w-[290px] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]',
          opacity: 0.9,
          driftX: 12,
          driftY: -12,
          driftDuration: 8,
          rotation: -6,
        },
      ],
    },
    pyramid: [
      {
        label: 'Top Notes',
        subtitle: 'Crystalline Mist',
        longevity: '0 – 45 Min',
        notes: ['Calabrian Bergamot', 'Neroli'],
        description:
          'Cold-pressed green Reggio bergamot oil bursts in fine sunlit spray alongside crisp Tunisian neroli.',
      },
      {
        label: 'Heart Notes',
        subtitle: 'Botanical Veil',
        longevity: '45 Min – 4 Hrs',
        notes: ['White Tea', 'Orange Blossom'],
        description:
          'Silver needle white tea leaves infuse delicate orange blossom petals with tranquil porcelain clarity.',
      },
      {
        label: 'Base Notes',
        subtitle: 'Mineral Trail',
        longevity: '4 – 10 Hrs',
        notes: ['Vetiver', 'White Musk', 'Cedar'],
        description:
          'Earthy Haitian vetiver root, sheer skin-like white musk, and Atlas cedar leave an effortless sunlit aura.',
      },
    ],
  },
  {
    id: 'velvet-noir',
    indexLabel: '03',
    name: 'Velvet Noir',
    family: 'Dark Floral · Leather',
    concentration: 'Extrait de Parfum · 36%',
    tagline: 'Midnight plum and crushed black rose draped in smoked suede.',
    description:
      'Nocturnal opulence carved in shadow: bruised dark plum, spiced pink peppercorn, velvety Damascus black rose, and supple glove leather warmed by tonka.',
    poeticExcerpt:
      'Worn after midnight, where silk meets bronze shadow.',
    palette: {
      primary: '#A8785E',
      accent: '#C9977C',
      accentSoft: 'rgba(168, 120, 94, 0.16)',
      bgTint: '#0C070B',
      glow: 'rgba(146, 76, 108, 0.34)',
      textOnAccent: '#0B070A',
    },
    assets: {
      bottle: '/assets/bottles/03-velvet-noir.png',
      background: '/assets/backgrounds/03-velvet-noir.webp',
      particles: [
        {
          src: '/assets/particles/noir-incense.png',
          layer: 'back',
          className:
            'top-[14%] left-[12%] w-[56vw] max-w-[540px] blur-[2px] mix-blend-screen',
          opacity: 0.6,
          driftX: 14,
          driftY: -10,
          driftDuration: 9.5,
          rotation: 3,
        },
        {
          src: '/assets/particles/noir-petal.png',
          layer: 'front',
          className:
            'bottom-[14%] right-[9%] w-[30vw] max-w-[260px] drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]',
          opacity: 0.92,
          driftX: -12,
          driftY: -14,
          driftDuration: 8.2,
          rotation: 8,
        },
      ],
    },
    pyramid: [
      {
        label: 'Top Notes',
        subtitle: 'Velvet Dusk',
        longevity: '0 – 35 Min',
        notes: ['Black Plum', 'Pink Pepper'],
        description:
          'Macerated dark Damson plum skin cracked open with vibrant rosy pink peppercorn.',
      },
      {
        label: 'Heart Notes',
        subtitle: 'Nocturnal Heart',
        longevity: '35 Min – 6 Hrs',
        notes: ['Black Rose', 'Suede', 'Patchouli'],
        description:
          'Baccara black rose petals pressed against soft brushed suede and aged dark Indonesian patchouli.',
      },
      {
        label: 'Base Notes',
        subtitle: 'Bronzed Skin',
        longevity: '6 – 16 Hrs',
        notes: ['Dark Leather', 'Tonka Bean'],
        description:
          'Smoked saddle leather softened with roasted Venezuelan tonka bean for an intoxicating late-night trail.',
      },
    ],
  },
]
