import { Suspense } from 'react'
import { OrdersPage } from '@/components/accounts/AccountPages'
export default function Page() {
  return (
    <Suspense fallback={null}>
      <OrdersPage />
    </Suspense>
  )
}