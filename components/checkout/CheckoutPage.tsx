"use client";
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAccountSession } from '@/components/accounts/AccountPages'
import { cartLineKey, getProduct, useCommerce } from '@/store/commerce'
import type { SunglassProduct } from '@/store/commerce'
import { configurationLabel, hasSACWhatsApp, unitPrice, whatsappEnquiry } from '@/utils/purchase'
import type { PrivatePrescription, PurchaseLine } from '@/utils/purchase'

const ink = 'text-(--espresso)'
const muted = 'text-[#665c50]'
const rule = 'border-[#cfc2b2]'
const kicker = 'text-sm font-semibold tracking-[.15em] uppercase text-[#76582c]'
const quiet = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border ${rule} bg-(--ivory) px-4 text-sm font-semibold hover:border-[#76582c] hover:bg-[#eee5d8]`
const primary = 'inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 bg-(--black) px-4 py-3 text-sm font-semibold tracking-wide text-(--ivory) hover:bg-(--espresso)'
const fieldClass = 'min-h-12 w-full min-w-0 border bg-(--ivory) px-3 text-base'
const money = (value: number) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const stages = ['Contact', 'Delivery', 'Payment']
const previewCoupon = { code: 'SACPREVIEW', rate: 0.1 }
const states = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
const paymentOptions = [
  { id: 'upi', name: 'UPI', note: 'Continue with a UPI app.', label: 'Preferred UPI app', options: ['Any UPI app', 'BHIM', 'Google Pay', 'PhonePe', 'Paytm'] },
  { id: 'card', name: 'Credit / Debit Card', note: 'A payment provider would collect card details securely.', label: 'Card type', options: ['Credit card', 'Debit card'] },
  { id: 'bank', name: 'Net Banking', note: 'A connected provider would redirect you to your bank.', label: 'Preferred bank', options: ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Other bank'] },
  { id: 'wallet', name: 'Wallets', note: 'Choose a wallet to preview this payment option.', label: 'Preferred wallet', options: ['Paytm Wallet', 'Amazon Pay', 'Other wallet'] },
  { id: 'cod', name: 'Cash on Delivery', note: 'Availability, fees and eligibility would be confirmed for your PIN code.', label: '', options: [] },
] as const

type CheckoutFields = { email: string; phone: string; name: string; pin: string; building: string; street: string; landmark: string; city: string; state: string }
type FieldKey = keyof CheckoutFields
type Errors = Partial<Record<FieldKey | 'payment' | 'accept', string>>
type PaymentId = typeof paymentOptions[number]['id']
type CheckoutItem = { line: PurchaseLine; prescription?: PrivatePrescription; key: string; product: SunglassProduct; unit: number | null }
type Confirmation = { reference: string; items: CheckoutItem[]; payment: string; location: string; savedAddress: boolean; updates: boolean }
const initialFields: CheckoutFields = { email: '', phone: '', name: '', pin: '', building: '', street: '', landmark: '', city: '', state: '' }
const deliveryFields = [
  { id: 'name', label: 'Full name', autoComplete: 'shipping name' },
  { id: 'pin', label: 'PIN code', autoComplete: 'shipping postal-code' },
  { id: 'building', label: 'House number / Building name', autoComplete: 'shipping address-line1' },
  { id: 'street', label: 'Street / Area', autoComplete: 'shipping address-line2' },
  { id: 'landmark', label: 'Landmark', autoComplete: 'off' },
  { id: 'city', label: 'City', autoComplete: 'shipping address-level2' },
] as const

function Icon({ name }: { name: 'lock' | 'arrow' | 'back' | 'bag' | 'check' | 'truck' | 'down' }) {
  const paths = { lock: 'M6 10h12v11H6zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3', arrow: 'M4 12h16m-6-6 6 6-6 6', back: 'M20 12H4m6-6-6 6 6 6', bag: 'M5 8h14l1 12H4L5 8Zm4 0V6a3 3 0 1 1 6 0v2', check: 'm5 12 4 4L19 6', truck: 'M3 5h12v11H3zM15 9h4l2 3v4h-6M6 16a2 2 0 1 0 4 0m5 0a2 2 0 1 0 4 0', down: 'm6 9 6 6 6-6' }
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}

function CheckoutHeader() {
  const contact = whatsappEnquiry('Hello SAC, I have a question about checkout.')
  return <header className="border-b border-(--gold)/35 bg-(--black) text-(--ivory)">
    <div className="mx-auto grid max-w-[1240px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 py-2 sm:gap-5 sm:px-8">
      <Link href="/" aria-label="SAC home" className="relative block h-13 w-15 focus-visible:outline-(--gold) sm:h-16 sm:w-24">
        <span className="absolute inset-0 grid place-items-center font-['Cormorant_Garamond',serif] text-xl text-(--gold)">SAC</span>
        <img src="/brand/sac-logo-web.png" alt="" className="relative h-full w-full bg-(--black) object-contain" onError={(event) => { event.currentTarget.hidden = true }} />
      </Link>
      <p className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold"><span className="hidden text-(--gold) min-[350px]:inline-flex"><Icon name="lock" /></span>Secure Checkout</p>
      <a className="inline-flex min-h-11 items-center justify-end text-right text-sm font-semibold text-(--gold) underline-offset-4 hover:underline focus-visible:outline-(--gold)" href={hasSACWhatsApp ? contact : '/about'} target={hasSACWhatsApp ? '_blank' : undefined} rel={hasSACWhatsApp ? 'noreferrer' : undefined}><span className="hidden sm:inline">Customer support</span><span className="sm:hidden">Support</span></a>
    </div>
  </header>
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return <div className="min-w-0">
    <label htmlFor={`checkout-${id}`} className="mb-1.5 block text-sm font-semibold">{label}</label>
    {children}
    {error && <p id={`checkout-${id}-error`} className="mt-1.5 text-sm font-semibold text-[#873c31]">{error}</p>}
  </div>
}

function Heading({ step, title, subtitle, headingRef }: { step: number; title: string; subtitle: string; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return <div className={`mb-5 border-b ${rule} pb-4`}>
    <p className={kicker}>Step 0{step + 1} / 03</p>
    <h2 ref={headingRef} tabIndex={-1} className="mt-1 scroll-mt-5 text-[clamp(2rem,5vw,3.25rem)] leading-none">{title}</h2>
    <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{subtitle}</p>
  </div>
}

function Thumbnail({ product }: { product: SunglassProduct }) {
  const [failed, setFailed] = useState(false)
  return <div className="grid size-17 shrink-0 place-items-center bg-(--sand) sm:size-20">{failed
    ? <span className="px-1 text-center text-sm">No image</span>
    : <img src={product.image} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />}</div>
}

function Items({ items, onQuantity, onRemove }: { items: CheckoutItem[]; onQuantity?: (key: string, quantity: number) => void; onRemove?: (key: string) => void }) {
  return <ul aria-label="Items in this checkout" className={`divide-y ${rule} divide-[#cfc2b2] border-y`}>
    {items.map(({ line, key, product, unit, prescription }) => <li key={key} className="flex min-w-0 items-start gap-3 py-4">
      <Thumbnail product={product} />
      <div className="min-w-0 flex-1">
        <p className="font-['Cormorant_Garamond',serif] text-[1.375rem] font-semibold leading-none">{product.name}</p>
        <p className={`mt-1 text-sm ${muted}`}>{line.colour || product.frameColour} · {configurationLabel(line.configuration)}</p>
        {line.configuration && <p className={`mt-1 text-sm ${muted}`}>{line.configuration.method === 'later' ? 'Prescription to be shared privately.' : prescription ? ('file' in prescription ? 'Prescription file selected for this session; not sent.' : 'Prescription entered for this session; not sent.') : 'Prescription details unavailable in this session.'}</p>}
        <p className="mt-1.5 text-sm font-semibold">{unit === null ? 'Price on request' : `${money(unit)} each`}{!onQuantity && ` · Qty ${line.quantity}`}</p>
        {onQuantity && <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <div role="group" aria-label={`Quantity for ${product.name}`} className={`inline-flex items-center border ${rule}`}>
            <button type="button" aria-label={`Decrease quantity for ${product.name}`} className="size-11 cursor-pointer text-lg disabled:cursor-default disabled:text-[#8d7f71]" disabled={line.quantity <= 1} onClick={() => onQuantity(key, line.quantity - 1)}>−</button>
            <output aria-label="Quantity" className="min-w-5 text-center text-sm tabular-nums">{line.quantity}</output>
            <button type="button" aria-label={`Increase quantity for ${product.name}`} className="size-11 cursor-pointer text-lg disabled:cursor-default disabled:text-[#8d7f71]" disabled={line.quantity >= 99} onClick={() => onQuantity(key, line.quantity + 1)}>+</button>
          </div>
          <button type="button" aria-label={`Remove ${product.name}`} className="min-h-11 cursor-pointer text-sm underline underline-offset-4" onClick={() => onRemove?.(key)}>Remove</button>
        </div>}
      </div>
    </li>)}
  </ul>
}

function OrderSummary({ items, onQuantity, onRemove }: { items: CheckoutItem[]; onQuantity: (key: string, quantity: number) => void; onRemove: (key: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState(false)
  const [couponError, setCouponError] = useState('')
  const knownSubtotal = items.reduce((total, row) => total + (row.unit ?? 0) * row.line.quantity, 0)
  const pending = items.some((item) => item.unit === null)
  const quantity = items.reduce((total, item) => total + item.line.quantity, 0)
  const discount = coupon ? Math.round(knownSubtotal * previewCoupon.rate * 100) / 100 : 0
  const subtotal = pending ? (knownSubtotal ? `${money(knownSubtotal)} + unpriced items` : 'Price on request') : money(knownSubtotal)
  const quote = pending ? 'Price on request' : money(knownSubtotal - discount)

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (code.trim().toUpperCase() !== previewCoupon.code) {
      setCouponError('That code isn’t available. Use SACPREVIEW to try a sample discount.')
      return
    }
    setCoupon(true)
    setCouponError('')
  }

  return <aside aria-label="Order summary" className={`order-first min-w-0 border ${rule} bg-[#f0e8dc] lg:sticky lg:top-5 lg:order-last lg:max-h-[calc(100dvh-2.5rem)] lg:overflow-y-auto`}>
    <button type="button" aria-expanded={expanded} aria-controls="checkout-summary" onClick={() => setExpanded(!expanded)} className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left text-sm lg:hidden"><span className="flex items-center gap-2 font-semibold"><Icon name="bag" /> Order summary ({quantity})</span><span className="flex items-center gap-1"><b>{quote}</b><span className={expanded ? 'rotate-180' : ''}><Icon name="down" /></span></span></button>
    <div id="checkout-summary" className={`${expanded ? 'block' : 'hidden'} px-4 pb-5 lg:block lg:p-5 xl:p-6`}>
      <h2 className="mb-4 hidden text-3xl leading-none lg:block">Order summary <span className={`text-sm ${muted}`}>&nbsp;({quantity})</span></h2>
      <Items items={items} onQuantity={onQuantity} onRemove={onRemove} />
      <form onSubmit={apply} noValidate className="my-4">
        <label htmlFor="checkout-coupon" className="mb-1.5 block text-sm font-semibold">Coupon or discount code</label>
        <div className="flex gap-2">
          <input id="checkout-coupon" value={code} onChange={(event) => { setCode(event.target.value); setCouponError('') }} aria-invalid={Boolean(couponError) || undefined} aria-describedby={couponError ? 'coupon-error' : 'coupon-hint'} className={`${fieldClass} ${couponError ? 'border-[#873c31]' : rule}`} placeholder="Enter code" autoComplete="off" />
          {coupon ? <button type="button" className={quiet} onClick={() => { setCoupon(false); setCode(''); setCouponError('') }}>Remove</button> : <button type="submit" className={quiet}>Apply</button>}
        </div>
        {couponError && <p id="coupon-error" role="alert" className="mt-1.5 text-sm font-semibold text-[#873c31]">{couponError}</p>}
        <p id="coupon-hint" role="status" className={`mt-1.5 text-sm ${muted}`}>{coupon ? (knownSubtotal ? 'SACPREVIEW applied to priced items only.' : 'SACPREVIEW selected. Savings can’t be estimated until items are priced.') : 'Preview only: SACPREVIEW gives 10% off priced items.'}</p>
      </form>
      <dl className={`space-y-2 border-t ${rule} pt-4 text-sm`}>
        {[['Subtotal', subtotal], ['Discount', coupon && !knownSubtotal ? 'Pending pricing' : discount ? `−${money(discount)}` : '—'], ['Shipping', 'Not confirmed'], ['Taxes', 'Not confirmed']].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt className={muted}>{label}</dt><dd className="text-right font-semibold">{value}</dd></div>)}
        {!pending && <div className="flex justify-between gap-3"><dt>Merchandise estimate</dt><dd className="font-semibold">{quote}</dd></div>}
        <div className={`flex items-baseline justify-between gap-3 border-t ${rule} pt-3`}><dt className="font-semibold">Final payable</dt><dd className="text-right font-['Cormorant_Garamond',serif] text-2xl font-semibold leading-none">To be confirmed</dd></div>
      </dl>
    </div>
  </aside>
}

export function CheckoutPage() {
  const params = useSearchParams()
  const direct = params?.get('source') === 'buy-now'
  return <CheckoutFlow key={direct ? 'direct' : 'bag'} direct={direct} />
}

function CheckoutFlow({ direct }: { direct: boolean }) {
  const { cart, prescriptions, checkoutDraft, setCheckoutDraft, updateQuantity, removeFromCart } = useCommerce()
  const { addresses, setAddresses, demoName } = useAccountSession()
  const [stage, setStage] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [fields, setFields] = useState(initialFields)
  const [updates, setUpdates] = useState(false)
  const [saveAddress, setSaveAddress] = useState(false)
  const [payment, setPayment] = useState<PaymentId | ''>('')
  const [paymentPreference, setPaymentPreference] = useState('')
  const [accept, setAccept] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const methods = paymentOptions.find((option) => option.id === payment)
  const selection = direct ? (checkoutDraft ? [{ line: checkoutDraft.line, prescription: checkoutDraft.prescription, key: 'direct' }] : [])
    : cart.map((line) => ({ line, prescription: prescriptions[cartLineKey(line)], key: cartLineKey(line) }))
  const items: CheckoutItem[] = selection.flatMap(({ line, prescription, key }) => {
    const product = getProduct(line.productId)
    return product ? [{ line, prescription, key, product, unit: unitPrice(product.price, line.configuration) }] : []
  })

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])

  function openStage(next: number) {
    setStage(next)
    setErrors({})
    window.requestAnimationFrame(() => stepHeading.current?.focus())
  }

  const cleanPhone = (value: string) => value.replace(/[\s()-]/g, '').replace(/^\+91/, '')

  function validate(index: number): Errors {
    const error: Errors = {}
    const value = (id: FieldKey) => fields[id].trim()
    if (index === 0) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) error.email = 'Enter a valid email address.'
      if (!/^[6-9]\d{9}$/.test(cleanPhone(value('phone')))) error.phone = 'Enter a valid 10-digit Indian mobile number.'
    } else if (index === 1) {
      if (!value('name')) error.name = 'Enter the recipient’s full name.'
      if (!/^[1-9]\d{5}$/.test(value('pin'))) error.pin = 'Enter a valid six-digit PIN code.'
      if (!value('building')) error.building = 'Enter a house number or building name.'
      if (!value('street')) error.street = 'Enter a street or area.'
      if (!value('city')) error.city = 'Enter the delivery city.'
      if (!states.includes(value('state'))) error.state = 'Select a state or union territory.'
    } else {
      if (!payment) error.payment = 'Select a payment method to preview.'
      if (!accept) error.accept = 'Accept the checkout preview terms to continue.'
    }
    return error
  }

  function focusErrors(nextStage: number, issues: Errors) {
    setStage(nextStage)
    setErrors(issues)
    const first = Object.keys(issues)[0]
    window.requestAnimationFrame(() => {
      const field = document.getElementById(`checkout-${first}`)
      field?.focus({ preventScroll: true })
      field?.scrollIntoView({ block: 'center' })
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!items.length) return
    for (let index = 0; index <= stage; index++) {
      const issues = validate(index)
      if (Object.keys(issues).length) { focusErrors(index, issues); return }
    }
    if (stage < 2) {
      setFurthest(Math.max(furthest, stage + 1))
      openStage(stage + 1)
      return
    }
    const savedAddress = Boolean(saveAddress && demoName)
    if (savedAddress) {
      const entry = { id: window.crypto.randomUUID(), label: 'Home', name: fields.name.trim(), phone: cleanPhone(fields.phone), line1: fields.building.trim(), line2: fields.street.trim(), city: fields.city.trim(), state: fields.state, pin: fields.pin.trim(), landmark: fields.landmark.trim(), isDefault: false }
      setAddresses((previous) => previous.some((address) => address.pin === entry.pin && address.line1 === entry.line1 && address.line2 === entry.line2 && address.name === entry.name)
        ? previous : [...previous, { ...entry, isDefault: previous.length === 0 }])
    }
    setConfirmation({
      reference: `PREVIEW-${window.crypto.randomUUID().slice(0, 8).toUpperCase()}`, items,
      payment: [methods?.name, paymentPreference].filter(Boolean).join(' · '),
      location: `${fields.city.trim()}, ${fields.state} · ${fields.pin.trim()}`, savedAddress, updates,
    })
    setFields(initialFields)
    window.scrollTo({ top: 0, behavior: 'instant' })
    window.requestAnimationFrame(() => document.getElementById('checkout-confirmation-title')?.focus())
  }

  function setValue(id: FieldKey, value: string) {
    setFields((previous) => ({ ...previous, [id]: value }))
    if (errors[id]) setErrors((previous) => ({ ...previous, [id]: undefined }))
  }

  function textInput(id: FieldKey, label: string, autoComplete: string) {
    const error = errors[id]
    const props = {
      id: `checkout-${id}`, value: fields[id], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(id, e.target.value),
      autoComplete, required: id !== 'landmark', maxLength: id === 'pin' ? 6 : id === 'phone' ? 18 : 160,
      inputMode: id === 'pin' ? 'numeric' as const : undefined, type: id === 'phone' ? 'tel' : id === 'email' ? 'email' : 'text',
      'aria-invalid': Boolean(error) || undefined, 'aria-describedby': error ? `checkout-${id}-error` : undefined,
    }
    return <Field key={id} id={id} label={label} error={error}>{id === 'phone'
      ? <div className={`flex min-w-0 items-center border ${error ? 'border-[#873c31]' : rule}`}><span className={`border-r ${rule} px-3 text-sm font-semibold`} id="checkout-phone-prefix">+91</span><input {...props} aria-describedby={error ? 'checkout-phone-prefix checkout-phone-error' : 'checkout-phone-prefix'} className={`${fieldClass} border-0`} /></div>
      : <input {...props} className={`${fieldClass} ${error ? 'border-[#873c31]' : rule}`} />}</Field>
  }

  const onQuantity = (key: string, quantity: number) => {
    if (direct && checkoutDraft) setCheckoutDraft({ ...checkoutDraft, line: { ...checkoutDraft.line, quantity } })
    else updateQuantity(key, quantity)
  }
  const onRemove = (key: string) => {
    if (direct) setCheckoutDraft(null)
    else removeFromCart(key)
  }
  const enquiry = whatsappEnquiry(`Hello SAC, could you confirm pricing and delivery for this selection?\n${items.map(({ line, product }) => `${line.quantity} × ${product.name} (${product.sku}), ${line.colour || product.frameColour}, ${configurationLabel(line.configuration)}`).join('\n')}`)
  const advanceLabel = stage === 2 ? 'Place Order' : `Continue to ${stages[stage + 1].toLowerCase()}`

  return <div className={`min-h-dvh bg-(--ivory) ${ink} [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#76582c]`}>
    <CheckoutHeader />
    {confirmation ? <OrderConfirmation order={confirmation} /> : <main className="mx-auto max-w-[1240px] px-4 pt-7 pb-32 sm:px-8 sm:pt-9 lg:pb-16">
      <div className="mb-5 lg:mb-7">
        <p className={kicker}>SAC eyewear · Checkout preview</p>
        <h1 className="mt-1 text-[clamp(2.75rem,6vw,4.5rem)] leading-none">Checkout</h1>
        <p className={`mt-2 text-sm ${muted}`}>Review your selection. No order or payment will be submitted in this preview.</p>
      </div>
      {items.length ? <>
        <nav aria-label="Checkout progress" className={`mb-5 grid grid-cols-3 border-b ${rule} lg:mb-7`}>
          {stages.map((label, index) => <button key={label} type="button" aria-current={index === stage ? 'step' : undefined} disabled={index > furthest} onClick={() => openStage(index)}
            className={`relative flex min-h-11 items-center justify-center gap-1 px-1 text-center text-sm font-semibold sm:gap-2 ${index <= furthest ? 'cursor-pointer hover:bg-[#eee5d8]' : `cursor-default ${muted}`} ${index === stage ? 'border-b-2 border-(--gold) bg-[#efe6d9]' : ''}`}><span className="hidden sm:inline" aria-hidden="true">0{index + 1}</span>{label}</button>)}
        </nav>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
          <OrderSummary items={items} onQuantity={onQuantity} onRemove={onRemove} />
          <form id="checkout-form" noValidate onSubmit={submit} className={`min-w-0 border ${rule} p-4 sm:p-6 lg:p-7`}>
            {stage === 0 && <>
              <Heading step={stage} title="Contact information" subtitle="Enter the email and mobile number you’d use for order updates." headingRef={stepHeading} />
              <div className="grid gap-4 sm:grid-cols-2">
                {textInput('email', 'Email address', 'email')}
                {textInput('phone', 'Mobile number', 'tel-national')}
              </div>
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 shrink-0 accent-[#76582c]" checked={updates} onChange={(event) => setUpdates(event.target.checked)} /> I’d like to receive order updates.</label>
              <p className={`text-sm ${muted}`}>No messages are sent from this preview.</p>
            </>}
            {stage === 1 && <>
              <Heading step={stage} title="Delivery information" subtitle="Enter a delivery address in India. Delivery timing and charges require confirmation from SAC." headingRef={stepHeading} />
              {demoName && addresses.length > 0 && <Field id="saved" label="Use a saved address"><select id="checkout-saved" value="" className={`${fieldClass} ${rule} mb-4`} onChange={(event) => {
                const chosen = addresses.find(({ id }) => id === event.target.value)
                if (!chosen) return
                setFields((previous) => ({ ...previous, name: chosen.name, pin: chosen.pin, building: chosen.line1, street: chosen.line2, city: chosen.city, state: states.includes(chosen.state) ? chosen.state : '', landmark: chosen.landmark }))
                setErrors({})
              }}><option value="">Choose an address</option>{addresses.map((address) => <option key={address.id} value={address.id}>{address.label} · {address.city} {address.pin}</option>)}</select></Field>}
              <div className="grid gap-4 sm:grid-cols-2">
                {deliveryFields.map(({ id, label, autoComplete }) => textInput(id, id === 'landmark' ? `${label} (optional)` : label, autoComplete))}
                <Field id="state" label="State / Union territory" error={errors.state}><select id="checkout-state" value={fields.state} onChange={(event) => setValue('state', event.target.value)} autoComplete="shipping address-level1" required aria-invalid={Boolean(errors.state) || undefined} aria-describedby={errors.state ? 'checkout-state-error' : undefined} className={`${fieldClass} ${errors.state ? 'border-[#873c31]' : rule}`}>
                  <option value="">Select a state</option>{states.map((state) => <option key={state}>{state}</option>)}
                </select></Field>
              </div>
              <label className="mt-3 flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 shrink-0 accent-[#76582c]" disabled={!demoName} checked={Boolean(demoName) && saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} /> Save address for this session</label>
              {!demoName && <p className={`text-sm ${muted}`}>Address saving is available when signed in to the SAC demo.</p>}
              <section className="mt-5" aria-labelledby="checkout-shipping"><h3 id="checkout-shipping" className="text-2xl">Delivery options</h3>
                <div className={`mt-2 flex items-start gap-3 border ${rule} bg-[#f0e8dc] p-3 text-sm`}><span className="text-[#76582c]"><Icon name="truck" /></span><div><p className="font-semibold">Standard delivery</p><p className={`mt-1 ${muted}`}>Estimated arrival, charges and free-shipping eligibility: to be confirmed by SAC.</p></div></div>
              </section>
            </>}
            {stage === 2 && <>
              <Heading step={stage} title="Payment method" subtitle="Choose how you’d like to pay. This preview does not collect payment credentials or charge you." headingRef={stepHeading} />
              <fieldset className="min-w-0" aria-describedby={errors.payment ? 'checkout-payment-error' : undefined}><legend className="sr-only">Choose a payment method</legend>
                <div className="grid gap-2 sm:grid-cols-2">{paymentOptions.map((option, index) => <label key={option.id} className={`flex min-h-11 cursor-pointer items-center gap-2 border px-3 py-2 text-sm font-semibold focus-within:outline-2 focus-within:outline-[#76582c] ${payment === option.id ? 'border-[#947140] bg-[#efe4d3]' : rule}`}><input id={index === 0 ? 'checkout-payment' : undefined} type="radio" className="size-4 shrink-0 accent-[#76582c]" name="payment-method" checked={payment === option.id} onChange={() => { setPayment(option.id); setPaymentPreference(''); setErrors((previous) => ({ ...previous, payment: undefined })) }} />{option.name}</label>)}</div>
                {errors.payment && <p id="checkout-payment-error" className="mt-2 text-sm font-semibold text-[#873c31]">{errors.payment}</p>}
              </fieldset>
              {methods && <div className={`mt-3 border ${rule} bg-[#f0e8dc] p-3`}>
                <p className={`text-sm ${muted}`}>{methods.note}</p>
                {!!methods.options.length && <div className="mt-2 max-w-sm"><Field id="preference" label={`${methods.label} (optional)`}><select id="checkout-preference" className={`${fieldClass} ${rule}`} value={paymentPreference} onChange={(event) => setPaymentPreference(event.target.value)}><option value="">Select a preference</option>{methods.options.map((option) => <option key={option}>{option}</option>)}</select></Field></div>}
              </div>}
              <details className={`mt-4 border-y ${rule}`}><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Checkout terms (preview)</summary><p className={`pb-3 text-sm leading-relaxed ${muted}`}>This preview does not place an order, authorise a payment or confirm delivery. Prices, payments, and fulfilment must be confirmed separately with SAC.</p></details>
              <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input id="checkout-accept" type="checkbox" className="size-4 shrink-0 accent-[#76582c]" checked={accept} aria-invalid={Boolean(errors.accept) || undefined} aria-describedby={errors.accept ? 'checkout-accept-error' : undefined} onChange={(event) => { setAccept(event.target.checked); setErrors((previous) => ({ ...previous, accept: undefined })) }} /> I accept the checkout preview terms.</label>
              {errors.accept && <p id="checkout-accept-error" className="text-sm font-semibold text-[#873c31]">{errors.accept}</p>}
            </>}
            {stage > 0 && <button type="button" className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline" onClick={() => openStage(stage - 1)}><Icon name="back" /> Back to {stages[stage - 1].toLowerCase()}</button>}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#cfc2b2] bg-(--ivory) px-4 pt-2 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-5 lg:border-0 lg:p-0">
              <button type="submit" className={primary}>{advanceLabel}<Icon name={stage === 2 ? 'lock' : 'arrow'} /></button>
              {stage === 2 && <p className={`mt-1.5 text-center text-sm ${muted}`}>Preview only · No payment will be taken.</p>}
            </div>
          </form>
        </div>
        <a href={enquiry} target="_blank" rel="noreferrer" className={`mt-4 inline-flex min-h-11 items-center text-sm ${muted} underline underline-offset-4`}>{hasSACWhatsApp ? 'Ask SAC for a quote on WhatsApp' : 'Open a checkout enquiry in WhatsApp'}</a>
      </> : <section className={`border ${rule} bg-[#f0e8dc] p-6 sm:p-8`}>
        <h2 className="text-3xl">{direct ? 'This checkout selection is no longer available.' : 'Your bag is empty.'}</h2>
        <p className={`mt-2 text-sm ${muted}`}>{direct ? 'Buy Now selections are kept for the current session.' : 'Add a frame to your bag to start checkout.'}</p>
        <Link href="/shop" className={`${quiet} mt-4`}>Continue Shopping <Icon name="arrow" /></Link>
      </section>}
    </main>}
  </div>
}

function OrderConfirmation({ order }: { order: Confirmation }) {
  return <main className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
    <div className="text-center">
      <span className="mx-auto mb-3 grid size-13 place-items-center rounded-full border border-(--gold) bg-[#f0e8dc] text-[#76582c]"><Icon name="check" /></span>
      <p className={kicker}>Confirmation preview · Not a placed order</p>
      <h1 id="checkout-confirmation-title" tabIndex={-1} className="mt-2 text-[clamp(2.5rem,7vw,4.5rem)] leading-none">Thank You for Your Order</h1>
      <p className={`mt-3 text-sm ${muted}`}>You’ve completed the checkout preview. No order was placed and no payment was taken.</p>
    </div>
    <section className={`mt-7 border ${rule} bg-[#f0e8dc] p-4 sm:p-6`} aria-labelledby="confirmed-items">
      <dl className="mb-5 grid gap-3 text-sm sm:grid-cols-3">
        {[['Preview reference', order.reference], ['Payment status', `${order.payment} · Not processed`], ['Estimated delivery', 'Not confirmed']].map(([label, value]) => <div key={label}><dt className={muted}>{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}
      </dl>
      <h2 id="confirmed-items" className="mb-2 text-2xl">Selection summary</h2>
      <Items items={order.items} />
      <p className={`mt-3 text-sm ${muted}`}>Delivery area: {order.location}</p>
      {order.updates && <p className={`mt-2 text-sm ${muted}`}>Order updates selected for this preview. No messages will be sent.</p>}
      {order.savedAddress && <p className={`mt-2 text-sm ${muted}`}>Address available under <Link className="inline-flex min-h-11 items-center underline" href="/account/addresses">Saved Addresses</Link> for this demo session.</p>}
    </section>
    <Link href="/shop" className={`${primary} mt-6 sm:w-auto`}>Continue Shopping <Icon name="arrow" /></Link>
  </main>
}
