import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo.tsx'

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
      <aside className="relative hidden overflow-hidden bg-night text-paper lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-12">
        <div className="pointer-events-none absolute -top-24 left-[-10%] h-80 w-80 rounded-full bg-ember/30 blur-3xl" />
        <div className="pointer-events-none absolute right-[-10%] bottom-0 h-72 w-72 rounded-full bg-[#3c342c] blur-3xl" />
        <div className="relative">
          <Logo light />
          <p className="mt-16 max-w-md font-display text-5xl leading-[1.05] font-medium tracking-tight">
            A quieter place to move work forward.
          </p>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-[#d9d0c5]">
            Keep the board in view, and keep accounts behind a session that survives a refresh.
          </p>
        </div>
        <div className="relative mt-16 grid max-w-md grid-cols-3 gap-3" aria-hidden="true">
          {['To do', 'In progress', 'Done'].map((column, index) => (
            <div key={column} className="rounded-2xl bg-white/6 p-3 ring-1 ring-white/10">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#c8bfb4] uppercase">{column}</p>
              <div className="mt-3 space-y-2">
                <div className={`h-14 rounded-xl ${index === 1 ? 'bg-ember/80' : 'bg-white/10'}`} />
                <div className="h-10 rounded-xl bg-white/8" />
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main className="flex min-h-dvh flex-col px-5 py-8 sm:px-10">
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-4xl font-medium tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
