import { Suspense } from 'react'
import AboutPage from '@/components/about/AboutPage'
export default function Page() {
  return (
    <Suspense fallback={null}>
      < AboutPage />
    </Suspense>
  )
}