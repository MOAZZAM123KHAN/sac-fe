import type { ReactNode } from 'react'

export type IconName =
  | 'arrow' | 'bag' | 'chevron' | 'close' | 'delivery' | 'heart' | 'instagram'
  | 'menu' | 'quality' | 'search' | 'support' | 'user' | 'design'

export function Icon({ name, size = 20, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: filled ? 'currentColor' : 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.25 4.25" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20c.7-4 3-6 6.5-6s5.8 2 6.5 6" /></>,
    heart: <path d="M20.8 5.8c-2-2.1-5.3-2.1-7.3 0L12 7.4l-1.5-1.6a4.9 4.9 0 0 0-7.3 0c-1.8 2-1.8 5.2 0 7.2L12 22l8.8-9c1.8-2 1.8-5.2 0-7.2Z" />,
    bag: <><path d="M4.5 8.5h15l-1 12h-13l-1-12Z" /><path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3" /></>,
    menu: <><path d="M3 7h18M3 12h18M3 17h18" /></>,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    arrow: <><path d="M4 12h15M14 7l5 5-5 5" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></>,
    design: <><path d="M4 15 12 3l8 12-8 6-8-6Z" /><path d="m4 15 8-1 8 1M12 3v11" /></>,
    quality: <><circle cx="12" cy="10" r="7" /><path d="m9 10 2 2 4-5M8 17l-1 4 5-2 5 2-1-4" /></>,
    delivery: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    support: <><circle cx="12" cy="12" r="9" /><path d="M5 14v-3a7 7 0 0 1 14 0v3M5 14h3v4H6a1 1 0 0 1-1-1v-3ZM19 14h-3v4h2a1 1 0 0 0 1-1v-3Z" /></>,
  }

  return <svg {...common}>{paths[name]}</svg>
}