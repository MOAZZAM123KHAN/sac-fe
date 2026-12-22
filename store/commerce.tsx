"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import type { PrivatePrescription, PurchaseConfiguration, PurchaseLine } from '@/utils/purchase'

export type SunglassProduct = {
  id: string
  slug: string
  name: string
  sku: string
  category: 'Sunglasses' | 'Eyeglasses'
  shape: 'Aviator' | 'Wayfarer' | 'Round' | 'Square' | 'Rectangle' | 'Sports' | 'Cat Eye' | 'Oval' | 'Geometric'
  gender: 'Men' | 'Women' | 'Unisex'
  frameColour: string
  lensColour: string
  image: string
  swatches: { name: string; hex: string }[]
  price: number | null
  originalPrice?: number
  measurements?: { lens?: number; bridge?: number; temple?: number }
  material?: string
  style?: string
  available?: boolean
}

export const sunglassesProducts: SunglassProduct[] = [
  {
    id: 'sac-sun-001',
    slug: 'gold-aviator',
    name: 'Gold Aviator Sunglasses',
    category: 'Sunglasses',
    sku: 'SAC-SUN-001',
    shape: 'Aviator',
    gender: 'Unisex',
    frameColour: 'Gold',
    lensColour: 'Charcoal',
    image: '/images/products/gold-aviator.png',
    swatches: [{ name: 'Gold', hex: '#b08b4f' }],
    price: null,
  },
  {
    id: 'sac-sun-002',
    slug: 'black-square',
    name: 'Black Square Sunglasses',
    category: 'Sunglasses',
    sku: 'SAC-SUN-002',
    shape: 'Square',
    gender: 'Unisex',
    frameColour: 'Black',
    lensColour: 'Smoke',
    image: '/images/products/black-square.png',
    swatches: [{ name: 'Black', hex: '#171716' }],
    price: null,
  },
  {
    id: 'sac-sun-003',
    slug: 'tortoise-wayfarer',
    name: 'Tortoiseshell Wayfarer',
    category: 'Sunglasses',
    sku: 'SAC-SUN-003',
    shape: 'Wayfarer',
    gender: 'Unisex',
    frameColour: 'Tortoiseshell',
    lensColour: 'Brown',
    image: '/images/products/tortoise-wayfarer.png',
    swatches: [{ name: 'Tortoiseshell', hex: '#68422b' }],
    price: null,
  },
  {
    id: 'sac-sun-004',
    slug: 'round-olive',
    name: 'Round Olive Sunglasses',
    category: 'Sunglasses',
    sku: 'SAC-SUN-004',
    shape: 'Round',
    gender: 'Unisex',
    frameColour: 'Espresso',
    lensColour: 'Olive',
    image: '/images/products/round-olive.png',
    swatches: [{ name: 'Espresso', hex: '#453a34' }],
    price: null,
  },
  {
    id: 'sac-sun-005',
    slug: 'amber-rectangle',
    name: 'Amber Rectangle Sunglasses',
    category: 'Sunglasses',
    sku: 'SAC-SUN-005',
    shape: 'Rectangle',
    gender: 'Women',
    frameColour: 'Amber',
    lensColour: 'Brown',
    image: '/images/products/amber-rectangle.png',
    swatches: [{ name: 'Amber', hex: '#a86127' }],
    price: null,
  },
  {
    id: 'sac-sun-006',
    slug: 'black-sport',
    name: 'Black Sport Sunglasses',
    category: 'Sunglasses',
    sku: 'SAC-SUN-006',
    shape: 'Sports',
    gender: 'Men',
    frameColour: 'Black',
    lensColour: 'Smoke',
    image: '/images/products/black-sport.png',
    swatches: [{ name: 'Black', hex: '#171716' }],
    price: null,
  },
]

export const eyeglassesProducts: SunglassProduct[] = [
  { id: 'sac-eye-001', slug: 'crystal-square', name: 'Crystal Square Optical', sku: 'SAC-EYE-001', category: 'Eyeglasses', shape: 'Square', gender: 'Unisex', frameColour: 'Transparent', lensColour: 'Clear', image: '/images/eyeglasses/crystal-square.png', swatches: [{ name: 'Crystal', hex: '#d8d2c8' }], price: 2499, material: 'Acetate', style: 'Minimal', available: true },
  { id: 'sac-eye-002', slug: 'gold-geometric', name: 'Gold Geometric Optical', sku: 'SAC-EYE-002', category: 'Eyeglasses', shape: 'Geometric', gender: 'Women', frameColour: 'Gold', lensColour: 'Clear', image: '/images/eyeglasses/gold-geometric.png', swatches: [{ name: 'Gold', hex: '#b08b4f' }], price: 3299, material: 'Metal', style: 'Contemporary', available: true },
  { id: 'sac-eye-003', slug: 'espresso-oval', name: 'Espresso Oval Optical', sku: 'SAC-EYE-003', category: 'Eyeglasses', shape: 'Oval', gender: 'Unisex', frameColour: 'Brown', lensColour: 'Clear', image: '/images/eyeglasses/espresso-oval.png', swatches: [{ name: 'Espresso', hex: '#4b332b' }], price: 2899, material: 'Acetate', style: 'Vintage', available: true },
  { id: 'sac-eye-004', slug: 'black-cat-eye', name: 'Black Cat Eye Optical', sku: 'SAC-EYE-004', category: 'Eyeglasses', shape: 'Cat Eye', gender: 'Women', frameColour: 'Black', lensColour: 'Clear', image: '/images/eyeglasses/black-cat-eye.png', swatches: [{ name: 'Black', hex: '#171716' }], price: 2799, material: 'Acetate', style: 'Bold', available: true },
  { id: 'sac-eye-005', slug: 'brown-classic', name: 'Brown Classic Optical', sku: 'SAC-EYE-005', category: 'Eyeglasses', shape: 'Rectangle', gender: 'Men', frameColour: 'Brown', lensColour: 'Clear', image: '/images/eyeglasses/brown-classic.png', swatches: [{ name: 'Brown', hex: '#674534' }], price: 2199, material: 'TR90', style: 'Classic', available: true },
  { id: 'sac-eye-006', slug: 'gold-round', name: 'Fine Gold Round Optical', sku: 'SAC-EYE-006', category: 'Eyeglasses', shape: 'Round', gender: 'Unisex', frameColour: 'Gold', lensColour: 'Clear', image: '/images/eyeglasses/gold-round.png', swatches: [{ name: 'Gold', hex: '#b08b4f' }], price: 3499, material: 'Metal', style: 'Classic', available: true },
  { id: 'sac-eye-007', slug: 'black-round', name: 'Black Round Optical', sku: 'SAC-EYE-007', category: 'Eyeglasses', shape: 'Round', gender: 'Men', frameColour: 'Black', lensColour: 'Clear', image: '/images/eyeglasses/black-round.png', swatches: [{ name: 'Black', hex: '#171716' }], price: 2599, material: 'TR90', style: 'Contemporary', available: true },
  { id: 'sac-eye-008', slug: 'clear-minimal', name: 'Clear Minimal Optical', sku: 'SAC-EYE-008', category: 'Eyeglasses', shape: 'Rectangle', gender: 'Women', frameColour: 'Transparent', lensColour: 'Clear', image: '/images/eyeglasses/clear-minimal.png', swatches: [{ name: 'Clear', hex: '#ddd6cb' }], price: 2399, material: 'Acetate', style: 'Minimal', available: true },
]

export const allProducts = [...sunglassesProducts, ...eyeglassesProducts]
export const featuredProducts = [sunglassesProducts[0], sunglassesProducts[1], eyeglassesProducts[2], eyeglassesProducts[1]]

export function productHref(product: Pick<SunglassProduct, 'category' | 'slug'>) {
  return `/${product.category.toLowerCase()}/${product.slug}`
}

export type CartItem = PurchaseLine & { lineId?: string }
export const cartLineKey = (item: CartItem) => item.lineId ?? item.productId

type CommerceValue = {
  wishlist: string[]
  cart: CartItem[]
  toggleWishlist: (id: string) => void
  isWishlisted: (id: string) => boolean
  addToCart: (productId: string, quantity?: number, colour?: string, configuration?: PurchaseConfiguration, prescription?: PrivatePrescription) => void
  removeFromCart: (lineId: string) => void
  updateQuantity: (lineId: string, quantity: number) => void
  prescriptions: Record<string, PrivatePrescription>
  checkoutDraft: { line: PurchaseLine; prescription?: PrivatePrescription } | null
  setCheckoutDraft: (draft: CommerceValue['checkoutDraft']) => void
  cartCount: number
}

const CommerceContext = createContext<CommerceValue | null>(null)

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}

export function CommerceProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [prescriptions, setPrescriptions] = useState<Record<string, PrivatePrescription>>({})
  const [checkoutDraft, setCheckoutDraft] = useState<CommerceValue['checkoutDraft']>(null)

  // 1. Load saved data once, after hydration
  useEffect(() => {
    setWishlist(readStored('sac-wishlist', []))
    setCart(readStored('sac-cart', []))
    setLoaded(true)
  }, [])

  // 2. Save only after loading, so the empty first state never overwrites saved data
  useEffect(() => {
    if (!loaded) return
    try { window.localStorage.setItem('sac-wishlist', JSON.stringify(wishlist)) } catch {}
  }, [wishlist, loaded])

  useEffect(() => {
    if (!loaded) return
    try { window.localStorage.setItem('sac-cart', JSON.stringify(cart)) } catch {}
  }, [cart, loaded])

  // 3. Keep other browser tabs in sync
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === 'sac-wishlist') setWishlist(readStored('sac-wishlist', []))
      if (event.key === 'sac-cart') setCart(readStored('sac-cart', []))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const value = useMemo<CommerceValue>(() => ({
    wishlist,
    cart,
    prescriptions,
    checkoutDraft,
    setCheckoutDraft,
    toggleWishlist: (id) => setWishlist((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]),
    isWishlisted: (id) => wishlist.includes(id),
    addToCart: (productId, quantity = 1, colour = '', configuration, prescription) => {
      const selectedColour = colour || getProduct(productId)?.swatches[0]?.name || ''
      const lineId = configuration ? window.crypto.randomUUID() : undefined
      if (lineId && prescription) setPrescriptions((items) => ({ ...items, [lineId]: prescription }))
      setCart((items) => {
        const existing = !configuration && items.find((item) => !item.configuration && item.productId === productId && (!item.colour || item.colour === selectedColour))
        if (existing) return items.map((item) => item === existing ? { ...item, quantity: item.quantity + quantity, colour: selectedColour } : item)
        const hasVariant = items.some((item) => item.productId === productId)
        return [...items, { productId, quantity, colour: selectedColour, configuration, lineId: lineId ?? (hasVariant ? `${productId}:${selectedColour}` : undefined) }]
      })
    },
    removeFromCart: (lineId) => {
      setCart((items) => items.filter((item) => cartLineKey(item) !== lineId))
      setPrescriptions(({ [lineId]: _removed, ...remaining }) => remaining)
    },
    updateQuantity: (lineId, quantity) => {
      setCart((items) => quantity < 1 ? items.filter((item) => cartLineKey(item) !== lineId) : items.map((item) => cartLineKey(item) === lineId ? { ...item, quantity } : item))
      if (quantity < 1) setPrescriptions(({ [lineId]: _removed, ...remaining }) => remaining)
    },
    cartCount: cart.reduce((total, item) => total + item.quantity, 0),
  }), [cart, wishlist, prescriptions, checkoutDraft])

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>
}

export function useCommerce() {
  const context = useContext(CommerceContext)
  if (!context) throw new Error('useCommerce must be used inside CommerceProvider')
  return context
}

export function getProduct(slugOrId: string | undefined) {
  return allProducts.find((product) => product.slug === slugOrId || product.id === slugOrId)
}
