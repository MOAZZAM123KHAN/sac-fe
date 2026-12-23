import { Suspense } from 'react'
import  ProductDetailPage  from '@/components/product/ProductDetailsPage'

export default function Page() {
  return (
    <Suspense fallback={null}>
    return <ProductDetailPage />
    </Suspense>
  )
}