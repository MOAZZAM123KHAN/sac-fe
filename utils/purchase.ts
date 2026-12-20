export const lenses = [
  { id: 'single', name: 'Single Vision', description: 'One prescription correction throughout the lens.', benefit: 'One viewing distance', guide: 'Used for a specific distance, such as reading or looking far away. Choose the distance written on your prescription.' },
  { id: 'progressive', name: 'Progressive', description: 'Multiple viewing distances in one seamless lens.', benefit: 'Near, intermediate and distance vision', guide: 'Different parts of the lens are intended for different distances, from reading to looking farther away.' },
  { id: 'computer', name: 'Computer Lens', description: 'Designed for screen use and intermediate or near-distance tasks.', benefit: 'Intermediate or near tasks', guide: 'Tell SAC how far away your screen is and what you need to see around your desk. Available designs must be confirmed.' },
  { id: 'bifocal', name: 'Bifocal', description: 'Two distinct viewing zones for near and distance vision.', benefit: 'Two viewing zones', guide: 'A bifocal has separate areas for near and distance viewing.' },
] as const

export type LensId = typeof lenses[number]['id']
export type PrescriptionMethod = 'upload' | 'manual' | 'later'
export type PrescriptionField = 'sph' | 'cyl' | 'axis' | 'add'
export type PrescriptionValues = { od: Record<PrescriptionField, string>; os: Record<PrescriptionField, string>; pd: string }
export type PrivatePrescription = { file: File } | { values: PrescriptionValues }
export type LensQuality = { id: string; name: string; description: string; use: string; surcharge: number | null }
// Populate per lens with confirmed catalogue entries. Provisional choices are not approved specifications.
export const lensQualities: Record<LensId, LensQuality[]> = { single: [], progressive: [], computer: [], bifocal: [] }
export const provisionalQualities: LensQuality[] = [
  { id: 'standard', name: 'Standard', description: 'Everyday vision correction.', use: 'Specifications to be confirmed by SAC.', surcharge: null },
  { id: 'advanced', name: 'Advanced', description: 'For customers looking for enhanced lens features.', use: 'Available features to be confirmed by SAC.', surcharge: null },
  { id: 'premium', name: 'Premium', description: 'For customers interested in premium lens construction and features.', use: 'Construction and available features to be confirmed by SAC.', surcharge: null },
  { id: 'recommendation', name: 'Custom / Recommended', description: 'Let SAC recommend a lens based on your prescription.', use: 'Options depend on your prescription and SAC’s catalogue.', surcharge: null },
]

export const prescriptionMethodLabel: Record<PrescriptionMethod, string> = { upload: 'Uploaded', manual: 'Entered manually', later: 'Share later' }

export type PurchaseConfiguration = { lens: LensId; quality: string; method: PrescriptionMethod }
export type PurchaseLine = { productId: string; quantity: number; colour: string; configuration?: PurchaseConfiguration }

export const lensName = (id: LensId) => lenses.find((lens) => lens.id === id)?.name ?? 'Prescription lenses'
const confirmedQuality = (config: PurchaseConfiguration) => lensQualities[config.lens]?.find((tier) => tier.id === config.quality)
export const qualityName = (config: PurchaseConfiguration) => confirmedQuality(config)?.name ?? provisionalQualities.find((tier) => tier.id === config.quality)?.name ?? 'SAC recommendation requested'
export const lensSurcharge = (config: PurchaseConfiguration) => confirmedQuality(config)?.surcharge ?? null

export function unitPrice(framePrice: number | null, configuration?: PurchaseConfiguration) {
  if (framePrice === null || !configuration) return framePrice
  const surcharge = lensSurcharge(configuration)
  return surcharge === null ? null : framePrice + surcharge
}

export function priceLabel(price: number | null) {
  return price === null ? 'Price on request' : `₹${price.toLocaleString('en-IN')}`
}

export function configurationLabel(config?: PurchaseConfiguration) {
  return config ? `Frame with prescription · ${lensName(config.lens)} · ${qualityName(config)}` : 'Frame only'
}

//const whatsappNumber = import.meta.env.VITE_SAC_WHATSAPP_NUMBER?.replace(/\D/g, '') ?? ''
  const whatsappNumber = process.env.NEXT_PUBLIC_SAC_WHATSAPP_NUMBER?.replace(/\D/g, '') ?? ''

export const hasSACWhatsApp = /^\d{7,15}$/.test(whatsappNumber)

export function whatsappEnquiry(message: string) {
  return `https://wa.me/${hasSACWhatsApp ? whatsappNumber : ''}?text=${encodeURIComponent(message)}`
}
