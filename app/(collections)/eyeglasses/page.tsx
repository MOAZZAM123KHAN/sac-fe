import { Suspense } from 'react'
import EyeglassesPage from '@/components/eyeglasses/EyeglassesPage'
export default function Page() {
  return (
    <Suspense fallback={null}>
      < EyeglassesPage />
    </Suspense>
  )
}