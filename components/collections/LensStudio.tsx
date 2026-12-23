"use client";
import { ReactNode, useEffect, useRef, useState } from 'react'
import { lensName, lensQualities, lenses, priceLabel, provisionalQualities } from '@/utils/purchase'
import type { LensId, PrescriptionField, PrescriptionMethod, PrescriptionValues, PrivatePrescription, PurchaseConfiguration } from '@/utils/purchase'

const border = 'border-(--espresso)/20'
const plainButton = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border ${border} px-4 text-sm font-semibold hover:bg-(--sand)`
const goldButton = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border border-(--gold) bg-(--gold) px-5 py-2 text-sm font-semibold tracking-wide text-(--black) hover:bg-(--sand) disabled:cursor-default disabled:border-(--sand) disabled:bg-(--sand)'
const textField = `mt-1 min-h-11 w-full min-w-0 border ${border} bg-(--ivory) px-3 text-base`
const eyebrow = 'font-semibold tracking-[.16em] uppercase'
const steps = ['Lens type', 'Lens quality', 'Prescription'] as const
const methods = [['upload', 'Upload prescription'], ['manual', 'Enter manually'], ['later', 'Share later']] as const
const emptyEye = { sph: '', cyl: '', axis: '', add: '' }
const fields: PrescriptionField[] = ['sph', 'cyl', 'axis', 'add']

export type StudioSelection = { configuration: PurchaseConfiguration; prescription?: PrivatePrescription }

function Icon({ name }: { name: 'back' | 'forward' | 'close' | 'upload' | 'check' }) {
  const paths = { back: 'M20 12H4m6-6-6 6 6 6', forward: 'M4 12h16m-6-6 6 6-6 6', close: 'm6 6 12 12M18 6 6 18', upload: 'M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5', check: 'm5 12 4 4L19 6' }
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function LensDrawing({ kind, tier = 0 }: { kind?: LensId; tier?: number }) {
  const lens = 'M16 19C27 12 57 12 72 18C78 21 79 31 75 42C70 55 52 58 39 55C24 53 17 44 14 33C12 26 13 22 16 19Z'
  return <svg aria-hidden="true" viewBox="0 0 90 70" className="h-12 w-16 text-(--espresso) sm:h-14 sm:w-[4.5rem]" fill="none" stroke="currentColor">
    <path d="M45 5v60M6 35h78" opacity=".22" strokeDasharray="2 3" />
    <path d={lens} strokeWidth="1.3" />
    {kind === 'single' && <><circle cx="45" cy="35" r="8" /><circle cx="45" cy="35" r="2" fill="currentColor" /></>}
    {kind === 'progressive' && <path d="M21 27q21 9 53 0M19 35q25 9 53 0M23 43q22 8 45 0" />}
    {kind === 'computer' && <><rect x="29" y="24" width="32" height="18" rx="2" /><path d="M45 42v6m-6 0h12" /></>}
    {kind === 'bifocal' && <path d="M33 53v-7a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v7" />}
    {!kind && tier < 3 && Array.from({ length: tier + 1 }, (_, index) => <path key={index} d={lens} transform={`translate(0 ${3 + index * 3})`} className="text-(--gold)" />)}
    {!kind && tier >= 3 && <><path d="m45 22 13 13-13 13-13-13 13-13Z" /><path d="M40 35h10m-5-5v10" /></>}
  </svg>
}

function OptionCard({ title, selected, drawing, price, onSelect, children }: { title: string; selected: boolean; drawing: ReactNode; price?: string; onSelect: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={selected} onClick={onSelect} className={`relative grid w-full min-w-0 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 border p-3 text-left motion-safe:transition-colors sm:gap-4 sm:p-4 lg:p-[1.125rem] ${selected ? 'border-(--gold) bg-(--sand)/60' : `${border} bg-(--ivory) hover:border-(--gold) hover:bg-(--sand)/40`}`}>
    <span className="grid place-items-center bg-(--sand)/55">{drawing}</span>
    <span className="min-w-0">
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pr-7"><span className="font-['Cormorant_Garamond',serif] text-[1.375rem] font-semibold leading-none">{title}</span>{price && <span className="text-[.8125rem] font-semibold">{price}</span>}</span>
      {children}
    </span>
    <span aria-hidden="true" className={`absolute top-3 right-3 grid size-5 place-items-center rounded-full border sm:top-4 sm:right-4 lg:top-[1.125rem] lg:right-[1.125rem] ${selected ? 'border-(--espresso) bg-(--gold)' : border}`}>{selected && <Icon name="check" />}</span>
  </button>
}

function validateManual(values: PrescriptionValues, lens: LensId) {
  const decimal = /^[+-]?(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/
  for (const [key, label] of [['od', 'Right eye (OD)'], ['os', 'Left eye (OS)']] as const) {
    const eye = values[key]
    if (!decimal.test(eye.sph.trim())) return `${label}: enter the SPH shown on your prescription, including zero if listed.`
    if (eye.cyl.trim() && !decimal.test(eye.cyl.trim())) return `${label}: enter CYL as a number, or leave it blank if not listed.`
    if ((Number(eye.cyl) !== 0 || eye.axis.trim()) && (!/^\d{1,3}$/.test(eye.axis.trim()) || Number(eye.axis) < 1 || Number(eye.axis) > 180)) return `${label}: enter an AXIS from 1 to 180 when CYL is non-zero.`
    if (lens !== 'single' && eye.add.trim() && !decimal.test(eye.add.trim())) return `${label}: enter ADD as a number, or leave it blank if not listed.`
  }
  if (values.pd.trim() && (!/^\d+(?:\.\d{1,2})?(?:\s*\/\s*\d+(?:\.\d{1,2})?)?$/.test(values.pd.trim()) || values.pd.split('/').some((part) => Number(part) <= 0))) return 'Enter PD in millimetres as one number or two numbers separated by a slash, or leave it blank if not listed.'
  return ''
}

export function LensStudio({ open, onDismiss, onConfirm }: { open: boolean; onDismiss: () => void; onConfirm: (selection: StudioSelection) => void }) {
  const [step, setStep] = useState(0)
  const [lens, setLens] = useState<LensId | null>(null)
  const [quality, setQuality] = useState('')
  const [method, setMethod] = useState<PrescriptionMethod>('later')
  const [file, setFile] = useState<File | null>(null)
  const [values, setValues] = useState<PrescriptionValues>({ od: { ...emptyEye }, os: { ...emptyEye }, pd: '' })
  const [accurate, setAccurate] = useState(false)
  const [error, setError] = useState('')
  const [stepHint, setStepHint] = useState('')
  const [fileError, setFileError] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const errorMessage = useRef<HTMLParagraphElement>(null)
  const verifiedTiers = lens ? lensQualities[lens] : []
  const tiers = verifiedTiers.length ? verifiedTiers : provisionalQualities

  useEffect(() => {
    const dialog = modal.current
    if (!open || !dialog) return
    if (!dialog.open) dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    if (content.current) content.current.scrollTop = 0
    title.current?.focus({ preventScroll: true })
  }, [open, step])

  function goTo(next: number) {
    setError('')
    setStepHint('')
    setStep(next)
  }

  function navigateStep(next: number) {
    if (next > 0 && !lens) {
      goTo(0)
      setStepHint('Choose a lens type first.')
    } else if (next > 1 && !quality) {
      goTo(1)
      setStepHint('Choose a lens quality before continuing to your prescription.')
    } else {
      goTo(next)
    }
  }

  function chooseLens(id: LensId) {
    if (id !== lens) {
      setLens(id)
      setQuality('')
      setAccurate(false)
    }
    goTo(1)
  }

  function updatePrescription() {
    setAccurate(false)
    setError('')
  }

  function dismiss() {
    modal.current?.close()
    onDismiss()
  }

  function confirm() {
    if (!lens || !quality) return
    let issue = ''
    let prescription: PrivatePrescription | undefined
    if (method === 'upload') {
      if (!file) issue = 'Choose a prescription file or select Share later.'
      else prescription = { file }
    }
    if (method === 'manual') {
      issue = validateManual(values, lens)
      if (!issue) {
        const eye = (side: 'od' | 'os') => ({ ...values[side], add: lens === 'single' ? '' : values[side].add })
        prescription = { values: { od: eye('od'), os: eye('os'), pd: values.pd } }
      }
    }
    if (!issue && method !== 'later' && !accurate) issue = 'Confirm the prescription information before continuing.'
    if (issue) {
      setError(issue)
      window.requestAnimationFrame(() => errorMessage.current?.focus())
      return
    }
    modal.current?.close()
    onConfirm({ configuration: { lens, quality, method }, prescription })
    goTo(0)
  }

  return <dialog ref={modal} aria-labelledby="lens-studio-title" onCancel={(event) => { event.preventDefault(); dismiss() }} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-(--ivory) p-0 text-(--espresso) backdrop:bg-(--black)/70 open:flex sm:top-3 sm:m-auto sm:h-[89dvh] sm:w-[91vw] sm:max-w-[1500px] sm:border sm:border-(--gold) [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-(--espresso)">
    <header className="relative shrink-0 bg-(--ivory) px-4 pt-[max(.625rem,env(safe-area-inset-top))] sm:px-7 sm:pt-3.5 lg:pt-2">
      <div className="flex items-center justify-between gap-2 lg:absolute lg:inset-x-7 lg:top-2">
        <div className="flex min-h-11 items-center sm:gap-2">
          <p className="text-[.8125rem] leading-tight font-semibold tabular-nums"><span className="block sm:inline">Step</span>{' '}{String(step + 1).padStart(2, '0')} / 03</p>
          {step > 0 && <button type="button" onClick={() => goTo(step - 1)} className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 px-1 text-sm font-semibold hover:underline"><Icon name="back" /><span className="sr-only sm:not-sr-only">Back</span></button>}
        </div>
        <button type="button" aria-label="Close Lens Studio" onClick={dismiss} className={`${plainButton} size-11 justify-self-end px-0`}><Icon name="close" /></button>
      </div>
      <div className="text-center lg:px-40">
        <p className={`${eyebrow} pointer-events-none absolute top-[calc(max(.625rem,env(safe-area-inset-top))+.875rem)] left-1/2 -translate-x-1/2 text-xs whitespace-nowrap text-[color:color-mix(in_srgb,var(--gold)_55%,var(--espresso))] sm:top-7 lg:static lg:translate-x-0`}><span aria-hidden="true" className="mr-2 hidden text-(--gold) sm:inline">◆</span>SAC Lens Studio</p>
        <h2 id="lens-studio-title" className="text-[1.75rem] leading-none sm:text-4xl lg:text-[2.5rem]">Let’s Find Your Perfect Lenses</h2>
        <p className="mt-0.5 text-sm">Choose your lens configuration in a few simple steps.</p>
      </div>
      <nav aria-label="Lens Studio steps" className={`mx-auto grid max-w-3xl grid-cols-3 border-b ${border}`}>
        {steps.map((label, index) => <button type="button" key={label} aria-current={index === step ? 'step' : undefined} onClick={() => navigateStep(index)} className={`relative flex min-h-11 cursor-pointer items-center justify-center px-1 pt-1 pb-2 text-center text-sm outline-offset-[-3px]! hover:bg-(--sand)/35 sm:text-base ${index === step ? 'font-semibold text-(--black) after:absolute after:inset-x-0 after:-bottom-px after:mx-auto after:h-0.5 after:w-8 after:rounded-full after:bg-(--gold)' : 'text-(--espresso)'}`}>{label}</button>)}
      </nav>
    </header>
    <div ref={content} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 max-sm:[scrollbar-width:thin] sm:px-7">
      <div key={step} className="mx-auto max-w-6xl motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
        <h3 ref={title} tabIndex={-1} className="text-[1.625rem] leading-none outline-none lg:text-3xl">{['What Type of Vision Correction Do You Need?', 'Choose Your Lens Quality', 'Your Prescription, Your Way'][step]}</h3>
        <div className={`mt-1.5 ${step === 1 ? 'lg:flex lg:items-center lg:justify-between lg:gap-5' : ''}`}>
          <p className="text-sm leading-relaxed">{['Select the lens type that best suits your everyday vision requirements.', 'Explore the available lens options and find the right balance for your needs.', 'Choose how you’d like to provide your prescription. Files and entries stay in this browser session and are not sent to SAC.'][step]}</p>
          {step === 1 && !verifiedTiers.length && <p className="mt-2 border-l-2 border-(--gold) bg-(--sand)/40 px-3 py-1.5 text-[.8125rem] leading-snug lg:mt-0 lg:max-w-sm">Provisional options for {lens ? lensName(lens) : 'your lens'}. SAC will confirm specifications, availability and pricing.</p>}
        </div>
        {step === 0 && <div className="mt-3.5 grid gap-2.5 md:auto-rows-fr md:grid-cols-2">{lenses.map((item) => (
          <OptionCard key={item.id} title={item.name} selected={lens === item.id} drawing={<LensDrawing kind={item.id} />} onSelect={() => chooseLens(item.id)}>
            <span className="mt-1.5 block text-sm leading-snug">{item.description}</span>
          </OptionCard>
        ))}</div>}
        {step === 1 && <>
          <div className="mt-2.5 grid gap-2.5 md:auto-rows-fr md:grid-cols-2">{tiers.map((tier, index) => (
            <OptionCard key={tier.id} title={tier.name} price={priceLabel(tier.surcharge)} selected={quality === tier.id} drawing={<LensDrawing tier={index} />} onSelect={() => { setQuality(tier.id); setError(''); setStepHint('') }}>
              <span className="mt-1 block text-sm leading-snug">{tier.description}</span>
              <span className={`mt-1 block border-t ${border} pt-1 text-[.8125rem] leading-snug`}><strong>Key features:</strong> {tier.use}</span>
            </OptionCard>
          ))}</div>
        </>}
        {step === 2 && <>
          <fieldset className="mt-3.5 min-w-0">
            <legend className="sr-only">Prescription method</legend>
            <div className="grid gap-2 md:grid-cols-3">{methods.map(([id, label]) => <label key={id} className={`flex min-h-11 cursor-pointer items-center gap-2 border px-3 py-2 text-sm font-semibold focus-within:outline-2 focus-within:outline-(--espresso) ${method === id ? 'border-(--gold) bg-(--sand)/60' : border}`}>
              <input type="radio" name="lens-studio-method" className="size-4 shrink-0 accent-(--espresso)" checked={method === id} onChange={() => { setMethod(id); updatePrescription() }} />{label}
            </label>)}</div>
          </fieldset>
          <div className={`mt-2.5 border ${border} p-3 text-sm leading-snug`}>
            {method === 'later' && <p>Continue without supplying a prescription now. Coordinate with SAC to share it privately before placing an order.</p>}
            {method === 'upload' && <>
              <label className={`flex cursor-pointer items-center gap-3 border border-dashed ${border} bg-(--sand)/40 px-3 py-2 focus-within:outline-2 focus-within:outline-(--espresso)`}>
                <span className="grid size-11 shrink-0 place-items-center border border-(--gold) bg-(--ivory)"><Icon name="upload" /></span>
                <span><strong className="block">{file ? 'Replace prescription file' : 'Choose prescription file'}</strong><span className="block">PDF, JPG or PNG · Up to 10 MB</span></span>
                <input type="file" className="sr-only" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" onChange={(event) => {
                  const selected = event.currentTarget.files?.[0]
                  event.currentTarget.value = ''
                  if (!selected) return
                  if (!/\.(pdf|jpe?g|png)$/i.test(selected.name) || (selected.type && !['application/pdf', 'image/jpeg', 'image/png'].includes(selected.type)) || !selected.size || selected.size > 10 * 1024 * 1024) {
                    setFileError(`Choose a non-empty PDF, JPG or PNG up to 10 MB.${file ? ' Your previous file is still selected.' : ''}`)
                    return
                  }
                  setFile(selected)
                  setFileError('')
                  updatePrescription()
                }} />
              </label>
              {fileError && <p role="alert" className="mt-2 font-semibold">{fileError}</p>}
              {file && <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><span role="status" className="min-w-0 wrap-anywhere">Selected: {file.name}</span><button type="button" className={plainButton} onClick={() => { setFile(null); setFileError(''); updatePrescription() }}>Remove file</button></div>}
            </>}
            {method === 'manual' && <>
              <details><summary className="min-h-11 cursor-pointer py-2 font-semibold">Prescription field guide</summary><p className="pb-3">Copy the signs and numbers exactly as written. SPH is sphere, CYL is cylinder, AXIS is the cylinder angle, ADD is additional power, and PD is pupillary distance in millimetres. Ask your optician if anything is unclear.</p></details>
              <div className="grid gap-3 md:grid-cols-2">
                {([['od', 'Right eye (OD)'], ['os', 'Left eye (OS)']] as const).map(([side, label]) => <fieldset key={side} className={`min-w-0 border ${border} p-2.5`}><legend className="px-1 font-semibold">{label}</legend>
                  <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                    {fields.filter((field) => field !== 'add' || lens !== 'single').map((field) => <label key={field} className="block min-w-0"><span className="block">{field.toUpperCase()}{field === 'sph' ? ' (required)' : ''}</span><input className={textField} inputMode={field === 'axis' ? 'numeric' : 'text'} maxLength={8} autoComplete="off" required={field === 'sph'} value={values[side][field]} onChange={(event) => { setValues({ ...values, [side]: { ...values[side], [field]: event.target.value } }); updatePrescription() }} /></label>)}
                  </div>
                </fieldset>)}
              </div>
              <div className="mt-2.5 grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_2fr]">
                <label className="block max-w-sm"><span className="block">PD (mm, if listed)</span><input className={textField} maxLength={15} autoComplete="off" placeholder="One value or left / right" value={values.pd} onChange={(event) => { setValues({ ...values, pd: event.target.value }); updatePrescription() }} /></label>
                <p className="text-[.8125rem] sm:pb-2">Enter AXIS if CYL is non-zero. Leave ADD and PD blank if they aren’t on your prescription.</p>
              </div>
            </>}
          </div>
          {method !== 'later' && <label className="mt-1.5 flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-sm font-semibold"><input type="checkbox" className="size-4 shrink-0 accent-(--espresso)" checked={accurate} onChange={(event) => { setAccurate(event.target.checked); setError('') }} />I confirm the prescription information I provided is accurate.</label>}
          {error && <p ref={errorMessage} tabIndex={-1} role="alert" className={`mt-2 border ${border} bg-(--sand) p-3 text-sm font-semibold`}>{error}</p>}
        </>}
      </div>
    </div>
    <div className={`shrink-0 border-t ${border} bg-(--ivory) px-4 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] sm:px-7`}>
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p role="status" className={`text-xs ${stepHint ? 'font-semibold' : ''}`}>{stepHint || 'Closing keeps your draft on this page.'}</p>
        <button type="button" className={goldButton} disabled={step === 0 ? !lens : step === 1 ? !quality : false} onClick={() => step === 2 ? confirm() : goTo(step + 1)}>{step === 2 ? 'Confirm Lens Selection' : 'Continue'} <Icon name={step === 2 ? 'check' : 'forward'} /></button>
      </div>
    </div>
  </dialog>
}
