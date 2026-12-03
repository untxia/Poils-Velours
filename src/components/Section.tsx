import type { ReactNode } from 'react'
import { t } from '../lib/i18n'

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-1.5 text-sm font-medium tracking-[-0.01em] text-ink/70">
      <span className="size-1.5 rounded-full bg-sky-4" aria-hidden="true" />
      {typeof children === 'string' ? t(children) : children}
    </span>
  )
}

// Titre mixte : une partie en serif italique, une partie en sans
export function Title({ serif, sans, light = false }: { serif: string; sans: string; light?: boolean }) {
  return (
    <h2 className={`mt-5 text-[clamp(44px,6.4vw,96px)] leading-[0.95] tracking-[-0.05em] font-normal ${light ? 'text-white' : 'text-ink'}`}>
      <span className="font-serif italic">{t(serif)}</span> <span className="font-sans">{t(sans)}</span>
    </h2>
  )
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-5 lg:px-8 ${className}`}>{children}</div>
}
