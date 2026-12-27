import { Suspense } from 'react'
import { BulkEnquiryPage } from '@/components/sunglasses/SunglassesPage'

export default function Page() {
  return (
    <Suspense fallback={null}>
      <BulkEnquiryPage />
    </Suspense>
  )
}