"use client";
import { createContext, FormEvent, ReactNode, useContext, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const rule = 'border-[#cfc2b2]'
const muted = 'text-[#665c50]'
const kicker = 'text-sm font-semibold uppercase tracking-[.14em] text-[#76582c]'
const action = 'inline-flex min-h-11 cursor-pointer items-center justify-center border px-4 py-2 text-sm font-semibold'
const primary = `${action} border-(--gold) bg-(--gold) text-(--black) hover:bg-[#d7b477]`
const secondary = `${action} ${rule} hover:border-[#76582c] hover:bg-[#eee5d8]`
const input = `mt-1 block min-h-11 w-full border ${rule} bg-(--ivory) px-3 text-base`

type Address = {
  id: string; label: string; name: string; phone: string; line1: string; line2: string;
  city: string; state: string; pin: string; landmark: string; isDefault: boolean
}

const addressFields = [
  { key: 'name', label: 'Full name', autoComplete: 'shipping name', required: true },
  { key: 'phone', label: 'Mobile number', autoComplete: 'shipping tel', required: true },
  { key: 'line1', label: 'Flat, house number and street', autoComplete: 'shipping address-line1', required: true },
  { key: 'line2', label: 'Area, building or apartment details', autoComplete: 'shipping address-line2', required: false },
  { key: 'city', label: 'City or town', autoComplete: 'shipping address-level2', required: true },
  { key: 'state', label: 'State or union territory', autoComplete: 'shipping address-level1', required: true },
  { key: 'pin', label: 'PIN code', autoComplete: 'shipping postal-code', required: true },
  { key: 'landmark', label: 'Nearby landmark', autoComplete: 'off', required: false },
] as const

type AddressField = (typeof addressFields)[number]['key']
const AccountContext = createContext<{
  addresses: Address[]
  setAddresses: React.Dispatch<React.SetStateAction<Address[]>>
  demoName: string | null
  signIn: (name: string) => void
  signOut: () => void
  signInRequested: boolean
  setSignInRequested: (requested: boolean) => void
} | null>(null)

export function AccountSessionProvider({ children }: { children: ReactNode }) {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [demoName, setDemoName] = useState<string | null>(null)
  const [signInRequested, setSignInRequested] = useState(false)
  const signOut = () => {
    setDemoName(null)
    setAddresses([])
    setSignInRequested(false)
  }
  return <AccountContext.Provider value={{ addresses, setAddresses, demoName, signIn: setDemoName, signOut, signInRequested, setSignInRequested }}>{children}</AccountContext.Provider>
}

export function useAccountSession() {
  const session = useContext(AccountContext)
  if (!session) throw new Error('Account session is not available.')
  return session
}

function AccountPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const { demoName, setSignInRequested } = useAccountSession()
  const pathname = usePathname()
  return (
    <main className="min-h-[65vh] bg-(--ivory) px-5 pt-32 pb-16 text-(--espresso) sm:px-8 sm:pt-36 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#76582c]">
      <div className="mx-auto max-w-5xl">
        <p className={kicker}>Your SAC</p>
        <h1 id="account-page-title" tabIndex={-1} className="mt-2 text-[clamp(3rem,7vw,5.25rem)] leading-[.95]">{demoName ? title : 'Sign in to continue'}</h1>
        {demoName ? <>
          <p className={`mt-4 max-w-2xl text-sm leading-relaxed ${muted}`}>{intro}</p>
          <nav aria-label="Account pages" className={`mt-7 flex flex-wrap gap-2 border-b ${rule} pb-4`}>
            {[['My orders', '/account/orders'], ['Saved addresses', '/account/addresses'], ['Wishlist', '/wishlist']].map(([label, path]) => (
            //   <NavLink key={path} to={path} className={({ isActive }) => `${secondary} ${isActive ? 'border-[#76582c]! bg-[#eee5d8]' : ''}`}>{label}</NavLink>
            <Link
  key={path}
  href={path}
  className={`${secondary} ${pathname === path ? 'border-[#76582c]! bg-[#eee5d8]' : ''}`}
>
  {label}
</Link>
            ))}
          </nav>
          {children}
        </> : <>
          <p className={`mt-4 text-sm ${muted}`}>Sign in to the SAC demo to view this account page.</p>
          <button type="button" className={`${primary} mt-5`} onClick={() => setSignInRequested(true)}>Sign in</button>
        </>}
      </div>
    </main>
  )
}

export function OrdersPage() {
  return (
    <AccountPage title="My orders" intro="When online ordering is connected, you’ll be able to review your purchases and delivery updates here.">
      <section className={`mt-7 border ${rule} bg-[#efe6d9] p-6 sm:p-8`} aria-labelledby="order-empty">
        <p className={kicker}>Order history</p>
        <h2 id="order-empty" className="mt-2 text-4xl">No orders to show.</h2>
        <p className={`mt-2 max-w-xl text-sm leading-relaxed ${muted}`}>SAC’s online checkout currently lets you review a selection and send an enquiry. It does not place an order or charge you.</p>
        <div className="mt-5 flex flex-wrap gap-2"><Link href="/shop" className={primary}>Explore eyewear</Link><Link href="/checkout" className={secondary}>Review shopping bag</Link></div>
      </section>
      <details className={`mt-5 border ${rule} px-5 sm:px-7`}>
        <summary className="min-h-11 cursor-pointer py-4 text-sm font-semibold">Preview an example order</summary>
        <div className={`border-t ${rule} py-5`}>
          <p className={kicker}>Example only · Not a real order</p>
          <h3 className="mt-2 text-3xl">Gold Aviator Sunglasses</h3>
          <p className={`mt-1 text-sm ${muted}`}>Gold · Frame only · Quantity 1</p>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[['Order reference', 'SAC-EXAMPLE-01'], ['Order date', 'Example not dated'], ['Order status', 'Awaiting confirmation'], ['Payment status', 'No payment taken'], ['Order total', 'Price on request'], ['Delivery', 'Shipping and tracking not available']].map(([label, value]) => (
              <div key={label} className={`border-t ${rule} pt-2`}><dt className="font-semibold">{label}</dt><dd className={`mt-1 ${muted}`}>{value}</dd></div>
            ))}
          </dl>
        </div>
      </details>
    </AccountPage>
  )
}

export function AddressesPage() {
  return <AccountPage title="Saved addresses" intro="Add and manage delivery addresses for this preview. Addresses stay in this tab while you browse SAC and are cleared when you sign out, reload, or close it. Nothing is sent to SAC."><AddressBook /></AccountPage>
}

function AddressBook() {
  const { addresses, setAddresses } = useAccountSession()
  const [editing, setEditing] = useState<Address | 'new' | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<Partial<Record<AddressField, string>>>({})
  const addButton = useRef<HTMLButtonElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const current = editing === 'new' ? null : editing

  function openEditor(address: Address | 'new') {
    setConfirmId(null)
    setErrors({})
    setEditing(address)
    window.requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus())
  }

  function closeEditor() {
    setEditing(null)
    addButton.current?.focus()
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? '').trim()
    const nextErrors: typeof errors = {}
    addressFields.forEach((field) => { if (field.required && !value(field.key)) nextErrors[field.key] = `Enter ${field.label.toLowerCase()}.` })
    if (value('phone') && !/^(?:\+91)?[6-9]\d{9}$/.test(value('phone').replace(/[\s()-]/g, ''))) nextErrors.phone = 'Enter a 10-digit Indian mobile number, with or without +91.'
    if (value('pin') && !/^[1-9]\d{5}$/.test(value('pin'))) nextErrors.pin = 'Enter a valid six-digit Indian PIN code.'
    setErrors(nextErrors)
    const invalid = addressFields.find(({ key }) => nextErrors[key])
    if (invalid) {
      window.requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`input[name="${invalid.key}"]`)?.focus())
      return
    }
    const entry: Address = {
      id: current?.id ?? window.crypto.randomUUID(), label: value('label'), name: value('name'), phone: value('phone'),
      line1: value('line1'), line2: value('line2'), city: value('city'), state: value('state'), pin: value('pin'),
      landmark: value('landmark'), isDefault: addresses.length === 0 || Boolean(current?.isDefault) || data.has('isDefault'),
    }
    setAddresses((items) => {
      const updated = current ? items.map((item) => item.id === entry.id ? entry : item) : [...items, entry]
      return entry.isDefault ? updated.map((item) => ({ ...item, isDefault: item.id === entry.id })) : updated
    })
    setNotice(current ? 'Address updated for this session.' : 'Address added for this session.')
    closeEditor()
  }

  function remove(id: string) {
    setAddresses((items) => {
      const remaining = items.filter((item) => item.id !== id)
      return remaining.some((item) => item.isDefault) ? remaining : remaining.map((item, index) => ({ ...item, isDefault: index === 0 }))
    })
    setConfirmId(null)
    setNotice('Address removed.')
    addButton.current?.focus()
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl">Address book</h2>
        <button ref={addButton} type="button" className={primary} aria-expanded={editing === 'new'} onClick={() => openEditor('new')}>Add address</button>
      </div>
      <p role="status" className={`mt-2 text-sm ${muted}`}>{notice}</p>
      {editing && <form ref={form} key={current?.id ?? 'new'} onSubmit={save} noValidate aria-labelledby="address-form-title" className={`mt-4 border ${rule} bg-[#efe6d9] p-4 sm:p-6`}>
        <h3 id="address-form-title" className="text-3xl">{current ? 'Edit address' : 'New delivery address'}</h3>
        <p className={`mt-1 text-sm ${muted}`}>All fields are required unless marked optional. This form is for addresses in India.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {addressFields.map((field) => (
            <label key={field.key} className="min-w-0 text-sm font-semibold">
              {field.label}{!field.required && <span className={`font-normal ${muted}`}> (optional)</span>}
              <input name={field.key} className={input} defaultValue={current?.[field.key]} autoComplete={field.autoComplete} required={field.required} maxLength={field.key === 'pin' ? 6 : field.key === 'phone' ? 22 : 180} type={field.key === 'phone' ? 'tel' : 'text'} inputMode={field.key === 'pin' ? 'numeric' : undefined} aria-invalid={errors[field.key] ? true : undefined} aria-describedby={errors[field.key] ? `address-${field.key}-error` : undefined} onChange={() => { if (errors[field.key]) setErrors((values) => ({ ...values, [field.key]: undefined })) }} />
              {errors[field.key] && <span id={`address-${field.key}-error`} className="mt-1 block text-[#873c31]">{errors[field.key]}</span>}
            </label>
          ))}
          <label className="text-sm font-semibold">Country<input className={input} value="India" readOnly autoComplete="shipping country-name" /></label>
          <label className="text-sm font-semibold">Address label<select className={input} name="label" defaultValue={current?.label ?? 'Home'}><option>Home</option><option>Work</option><option>Other</option></select></label>
        </div>
        {addresses.length > 0 && !current?.isDefault && <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" name="isDefault" className="size-4 accent-[#76582c]" /> Set as default address</label>}
        <div className="mt-5 flex flex-wrap gap-2"><button type="submit" className={primary}>Save address</button><button type="button" className={secondary} onClick={closeEditor}>Cancel</button></div>
      </form>}
      {!addresses.length && !editing && <div className={`mt-4 border ${rule} py-10 text-center`}><h3 className="text-3xl">No saved addresses yet.</h3><p className={`mx-auto mt-2 max-w-md px-3 text-sm ${muted}`}>Add a delivery address to preview how your address book will look.</p></div>}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {addresses.map((address) => (
          <article key={address.id} className={`min-w-0 border ${rule} p-5`}>
            <div className="flex flex-wrap items-center gap-2"><h3 className="text-3xl">{address.label}</h3>{address.isDefault && <span className="border border-[#cfc2b2] bg-[#efe6d9] px-2 py-1 text-xs font-semibold">Default</span>}</div>
            <address className="mt-2 text-sm leading-relaxed not-italic wrap-anywhere">
              <strong>{address.name}</strong><br />{address.line1}{address.line2 && <><br />{address.line2}</>}<br />{address.city}, {address.state} {address.pin}<br />India
              {address.landmark && <><br />Landmark: {address.landmark}</>}<br />{address.phone}
            </address>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={secondary} onClick={() => openEditor(address)}>Edit<span className="sr-only"> {address.label} address</span></button>
              {!address.isDefault && <button type="button" className={secondary} onClick={(event) => {
                setAddresses((items) => items.map((item) => ({ ...item, isDefault: item.id === address.id })))
                setNotice(`${address.label} set as the default address.`)
                event.currentTarget.parentElement?.querySelector('button')?.focus()
              }}>Set as default<span className="sr-only"> for {address.label}</span></button>}
              <button type="button" className={secondary} aria-expanded={confirmId === address.id} onClick={() => setConfirmId(confirmId === address.id ? null : address.id)}>Remove<span className="sr-only"> {address.label} address</span></button>
            </div>
            {confirmId === address.id && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span>Remove this address?</span><button type="button" className={secondary} onClick={() => { if (current?.id === address.id) closeEditor(); remove(address.id) }}>Confirm removal</button></div>}
          </article>
        ))}
      </div>
    </>
  )
}
