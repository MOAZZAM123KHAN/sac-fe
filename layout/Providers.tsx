"use client";
import { ReactNode } from 'react'
import { CommerceProvider } from '@/store/commerce'
import { AccountSessionProvider } from '@/components/accounts/AccountPages'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <CommerceProvider>
      <AccountSessionProvider>{children}</AccountSessionProvider>
    </CommerceProvider>
  )
}