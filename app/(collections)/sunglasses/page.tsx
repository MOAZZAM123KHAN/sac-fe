import { Suspense } from 'react'
import { SunglassesCollectionPage } from '@/components/sunglasses/SunglassesPage'

export default function Page() {
  return (
    <Suspense fallback={null}>
      < SunglassesCollectionPage />
    </Suspense>
  )
}