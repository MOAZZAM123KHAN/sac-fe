import { Suspense } from 'react'
import ShopPage from '@/components/Shop/ShopPage'

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ShopPage />
    </Suspense>
  )
}