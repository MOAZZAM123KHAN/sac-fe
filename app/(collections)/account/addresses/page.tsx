import { Suspense } from 'react'
import { AddressesPage } from '@/components/accounts/AccountPages'

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AddressesPage />
    </Suspense>
  )
}