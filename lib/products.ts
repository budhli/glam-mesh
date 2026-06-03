export type Category =
  | 'foundation'
  | 'lipstick'
  | 'eyeshadow'
  | 'blush'
  | 'mascara'
  | 'skincare'

export interface Product {
  id: string
  name: string
  brand: string
  category: Category
  price: number
  description: string
  tags: string[]
  icon: string
  image: string
  shades?: { name: string; hex: string }[]
}

export const PRODUCTS: readonly Product[] = [
  // ── Foundations ──────────────────────────────────────────────────────────
  {
    id: 'p1',
    name: 'Velvet Skin Matte Foundation',
    brand: 'Lumière',
    category: 'foundation',
    price: 38,
    description:
      'A full-coverage matte foundation that controls oil all day. Ideal for medium skin tones with a neutral or warm undertone. Lightweight formula that minimises the appearance of pores and keeps shine at bay for up to 16 hours.',
    tags: [
      'matte',
      'full-coverage',
      'medium-skin',
      'oily-skin',
      'pore-minimising',
      'long-wear',
      'neutral-undertone',
      'warm-undertone',
    ],
    icon: '🪞',
    image: '/products/foundation-matte.png',
    shades: [
      { name: 'Porcelain', hex: '#f5e6d3' },
      { name: 'Ivory', hex: '#f0d5b0' },
      { name: 'Sand', hex: '#d4a678' },
      { name: 'Warm Beige', hex: '#c4946a' },
      { name: 'Caramel', hex: '#9b6b45' },
      { name: 'Espresso', hex: '#6b3d1e' },
    ],
  },
  {
    id: 'p2',
    name: 'Dewdrop Radiance Foundation',
    brand: 'Glow Lab',
    category: 'foundation',
    price: 42,
    description:
      'A buildable dewy foundation that delivers a lit-from-within luminosity. Perfect for olive and medium-deep skin tones with warm or golden undertones. Hydrating formula enriched with hyaluronic acid — great for dry and combination skin.',
    tags: [
      'dewy',
      'buildable-coverage',
      'olive-skin',
      'medium-deep-skin',
      'dry-skin',
      'combination-skin',
      'hydrating',
      'warm-undertone',
      'golden-undertone',
      'luminous',
    ],
    icon: '✨',
    image: '/products/foundation-radiance.png',
    shades: [
      { name: 'Pearl', hex: '#f8ede3' },
      { name: 'Vanilla', hex: '#f0d4b5' },
      { name: 'Honey', hex: '#c8925a' },
      { name: 'Golden', hex: '#b87a42' },
      { name: 'Chestnut', hex: '#8b5e3c' },
      { name: 'Mahogany', hex: '#5c3020' },
    ],
  },
  {
    id: 'p3',
    name: 'Richness Serum Foundation',
    brand: 'Umber & Co.',
    category: 'foundation',
    price: 46,
    description:
      'A skin-nourishing serum foundation formulated specifically for deep and deep-dark skin tones with cool, neutral, or warm undertones. Provides medium-to-full coverage with a natural satin finish. Infused with niacinamide to even tone and reduce hyperpigmentation over time.',
    tags: [
      'satin',
      'medium-coverage',
      'full-coverage',
      'deep-skin',
      'deep-dark-skin',
      'cool-undertone',
      'neutral-undertone',
      'hyperpigmentation',
      'niacinamide',
      'serum-foundation',
    ],
    icon: '🌑',
    image: '/products/foundation-serum.png',
    shades: [
      { name: 'Alabaster', hex: '#f7e8d8' },
      { name: 'Buff', hex: '#e8c99a' },
      { name: 'Tawny', hex: '#c08b5c' },
      { name: 'Sienna', hex: '#a0673a' },
      { name: 'Umber', hex: '#7a4a28' },
      { name: 'Ebony', hex: '#4a2510' },
    ],
  },

  // ── Lipsticks ─────────────────────────────────────────────────────────────
  {
    id: 'p4',
    name: 'Velvet Vice Matte Lipstick',
    brand: 'Lumière',
    category: 'lipstick',
    price: 24,
    description:
      'A bold, long-wearing matte lipstick in a rich berry-red shade. Intensely pigmented with a non-drying matte finish. Flatters medium to deep skin tones. Lasts up to 12 hours without feathering.',
    tags: [
      'matte',
      'long-wear',
      'bold',
      'berry-red',
      'medium-skin',
      'deep-skin',
      'high-pigment',
      'non-drying',
    ],
    icon: '💄',
    image: '/products/lip-colour.png',
  },
  {
    id: 'p5',
    name: 'Silk Kiss Satin Lip Colour',
    brand: 'Glow Lab',
    category: 'lipstick',
    price: 22,
    description:
      'A comfortable satin-finish lipstick in a warm nude-rose shade that suits fair to medium skin tones. Enriched with vitamin E and jojoba oil for soft, conditioned lips all day.',
    tags: [
      'satin',
      'nude-rose',
      'fair-skin',
      'light-skin',
      'medium-skin',
      'vitamin-e',
      'moisturising',
      'everyday',
      'warm-undertone',
    ],
    icon: '💋',
    image: '/products/lip-colour.png',
  },
  {
    id: 'p6',
    name: 'Glass Hour Lip Gloss',
    brand: 'Prism Beauty',
    category: 'lipstick',
    price: 18,
    description:
      'A non-sticky, high-shine lip gloss in a sheer peachy coral. Plumps lips with hyaluronic acid and gives a glossy, juicy finish. Universally flattering — works on all skin tones. Perfect for layering over lipstick or wearing alone.',
    tags: [
      'gloss',
      'sheer',
      'peach-coral',
      'plumping',
      'all-skin-tones',
      'layerable',
      'non-sticky',
      'hydrating',
    ],
    icon: '✨',
    image: 'https://media.ulta.com/i/ulta/2635737?wid=400&hei=400&fmt=webp',
  },
  {
    id: 'p7',
    name: 'Deep Velvet Lip Crème',
    brand: 'Umber & Co.',
    category: 'lipstick',
    price: 26,
    description:
      'A rich, deeply pigmented lip crème in warm chocolate-mahogany. Creamy matte formula designed to complement deep and deep-dark skin tones with warm or golden undertones. Moisturising shea butter base prevents dryness.',
    tags: [
      'matte',
      'deep-skin',
      'deep-dark-skin',
      'chocolate',
      'mahogany',
      'warm-undertone',
      'golden-undertone',
      'moisturising',
      'shea-butter',
    ],
    icon: '🍫',
    image: '/products/lip-creme.png',
  },

  // ── Eyeshadow ─────────────────────────────────────────────────────────────
  {
    id: 'p8',
    name: 'Sunset Hours Eyeshadow Palette',
    brand: 'Prism Beauty',
    category: 'eyeshadow',
    price: 54,
    description:
      'A 12-pan eyeshadow palette in warm terracotta, bronze, rust, and champagne tones. Features matte, shimmer, and glitter finishes for both day and night looks. Buildable pigment that blends effortlessly. Flatters warm and olive undertones especially well.',
    tags: [
      'palette',
      'warm-tones',
      'terracotta',
      'bronze',
      'shimmer',
      'matte',
      'glitter',
      'olive-skin',
      'medium-skin',
      'warm-undertone',
      'blendable',
    ],
    icon: '🌅',
    image: '/products/eyeshadow-palette.png',
  },
  {
    id: 'p9',
    name: 'Midnight Smoke Eyeshadow Palette',
    brand: 'Noir Edit',
    category: 'eyeshadow',
    price: 58,
    description:
      'A 10-pan smoky palette featuring charcoal, black, deep plum, and silver. Ultra-pigmented formula built for deep and fair skin tones alike. Mix matte and metallic finishes for a dramatic, editorial look.',
    tags: [
      'palette',
      'smoky',
      'charcoal',
      'plum',
      'metallic',
      'matte',
      'deep-skin',
      'fair-skin',
      'editorial',
      'dramatic',
      'high-pigment',
    ],
    icon: '🌙',
    image: '/products/smoky-palette.png',
  },

  // ── Blush ─────────────────────────────────────────────────────────────────
  {
    id: 'p10',
    name: 'Petal Soft Powder Blush',
    brand: 'Glow Lab',
    category: 'blush',
    price: 28,
    description:
      'A finely milled powder blush in a soft rose-pink that gives a natural flush. Buildable from sheer to medium coverage. Suits fair to medium skin tones. Long-lasting, non-cakey formula with a subtle luminous finish.',
    tags: [
      'powder',
      'rose-pink',
      'fair-skin',
      'light-skin',
      'medium-skin',
      'buildable',
      'natural',
      'luminous',
      'long-wear',
    ],
    icon: '🌸',
    image: '/products/powder-blush.png',
  },
  {
    id: 'p11',
    name: 'Flush Rush Liquid Blush',
    brand: 'Prism Beauty',
    category: 'blush',
    price: 32,
    description:
      'A highly pigmented liquid blush in a vibrant berry-mauve. A single drop blends to a seamless, skin-like flush that lasts all day. Suitable for medium to deep skin tones. Melts into foundation or bare skin without streaking.',
    tags: [
      'liquid',
      'berry-mauve',
      'medium-skin',
      'deep-skin',
      'high-pigment',
      'seamless',
      'long-wear',
      'buildable',
    ],
    icon: '💧',
    image: '/products/blush.png',
  },

  // ── Mascara ───────────────────────────────────────────────────────────────
  {
    id: 'p12',
    name: 'Lash Drama Volumising Mascara',
    brand: 'Noir Edit',
    category: 'mascara',
    price: 22,
    description:
      'A jet-black volumising mascara that coats every lash for a full, dramatic fringe. Buildable formula with a thick, bristled brush. Smudge-proof and humidity-resistant. Works on all lash types including sparse or short lashes.',
    tags: [
      'volumising',
      'black',
      'full-lash',
      'smudge-proof',
      'humidity-resistant',
      'dramatic',
      'all-lash-types',
      'buildable',
    ],
    icon: '👁️',
    image: '/products/mascara-volume.png',
  },
  {
    id: 'p13',
    name: 'Curl & Define Lengthening Mascara',
    brand: 'Lumière',
    category: 'mascara',
    price: 20,
    description:
      'A lengthening and curling mascara with a precision wand that separates and defines lashes. Lightweight formula that holds a curl all day without flaking. Great for straight or downward-pointing lashes.',
    tags: [
      'lengthening',
      'curling',
      'defining',
      'no-flake',
      'lightweight',
      'precision',
      'straight-lashes',
      'fine-lashes',
    ],
    icon: '🌿',
    image: '/products/mascara-curl.png',
  },

  // ── Skincare ──────────────────────────────────────────────────────────────
  {
    id: 'p14',
    name: 'Radiance Boost Vitamin C Serum',
    brand: 'Glow Lab',
    category: 'skincare',
    price: 48,
    description:
      'A brightening vitamin C serum that fades dark spots, evens skin tone, and boosts radiance. Formulated with 15% stabilised ascorbic acid plus ferulic acid for enhanced stability. Suitable for all skin tones including those with hyperpigmentation or uneven tone. Lightweight, fast-absorbing texture.',
    tags: [
      'serum',
      'vitamin-c',
      'brightening',
      'hyperpigmentation',
      'dark-spots',
      'all-skin-tones',
      'antioxidant',
      'uneven-tone',
      'fast-absorbing',
    ],
    icon: '🍊',
    image: '/products/vitamin-c-serum.png',
  },
  {
    id: 'p15',
    name: 'Invisible Shield SPF 50 Primer',
    brand: 'Prism Beauty',
    category: 'skincare',
    price: 36,
    description:
      'A weightless SPF 50 primer that protects against UVA/UVB rays while blurring pores and creating a smooth canvas for makeup. Invisible on all skin tones — no white cast. Hydrating formula with hyaluronic acid and niacinamide. Suitable for oily, combination, and sensitive skin.',
    tags: [
      'spf',
      'spf-50',
      'primer',
      'no-white-cast',
      'all-skin-tones',
      'pore-blurring',
      'oily-skin',
      'combination-skin',
      'sensitive-skin',
      'hyaluronic-acid',
      'niacinamide',
      'uv-protection',
    ],
    icon: '🛡️',
    image: '/products/spf-primer.png',
  },
]

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}

export function searchProducts(query: string): Product[] {
  if (!query?.trim()) return []
  const q = query.toLowerCase()
  return PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.tags.some(t => t.includes(q))
  )
}

export function getByCategory(category: Category): Product[] {
  return PRODUCTS.filter((p) => p.category === category)
}
