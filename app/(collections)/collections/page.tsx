import { Suspense } from 'react'
import CollectionsPage from '@/components/collectionPage/CollectionsPage'
export default function Page() {
  return (
    <Suspense fallback={null}>
      < CollectionsPage />
    </Suspense>
  )
}