import type { ReactNode } from 'react'
import { AuthBrandLogo } from './AuthBrandLogo.tsx'
import { AuthKanbanVisual } from './AuthKanbanVisual.tsx'

type AuthSplitShellProps = {
  variant: 'login' | 'signup'
  heroHeadline: string
  heroHighlight: string
  heroDescription: string
  formTitle: string
  formSubtitle: string
  children: ReactNode
  footer: ReactNode
}

const HIGHLIGHTS = [
  'Visual Kanban Flow',
  'Real-Time Clarity',
  'Secure Cloud Workspace',
]

export function AuthSplitShell({
  variant,
  heroHeadline,
  heroHighlight,
  heroDescription,
  formTitle,
  formSubtitle,
  children,
  footer,
}: AuthSplitShellProps) {
  return (
    <div className="auth-scope min-h-dvh bg-[#F3F7FF] text-[#14213D] lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(460px,0.92fr)]">
      {/* Left Brand & Illustration Showcase Panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#0B1E3F] via-[#102A56] to-[#13356E] text-white lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-10 xl:px-16 xl:py-12">
        {/* Subtle architectural grid & ambient blue lighting */}
        <div className="auth-grid-pattern pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#2563EB]/30 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-[-60px] h-96 w-96 rounded-full bg-[#60A5FA]/22 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#60A5FA]/25 to-transparent"
          aria-hidden="true"
        />

        {/* Top: Brand Logo */}
        <div className="relative z-10 animate-nb-fade-up">
          <AuthBrandLogo variant="dark" size="lg" />
        </div>

        {/* Center: Editorial Copy + Custom Kanban Illustration */}
        <div className="relative z-10 my-auto py-8">
          <div className="max-w-[500px] animate-nb-fade-up">
            <h2 className="text-[2.35rem] leading-[1.12] font-bold tracking-[-0.03em] text-white xl:text-[2.75rem]">
              {heroHeadline}{' '}
              <span className="bg-gradient-to-r from-[#93C5FD] via-[#60A5FA] to-white bg-clip-text text-transparent">
                {heroHighlight}
              </span>
            </h2>
            <p className="mt-4 max-w-[440px] text-[15.5px] leading-[1.65] text-[#CBD9F2]">
              {heroDescription}
            </p>
          </div>

          <div className="mt-7 animate-nb-fade-up-delay">
            <AuthKanbanVisual variant={variant} />
          </div>
        </div>

        {/* Bottom: Clean SaaS Highlights */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[12.5px] font-medium text-[#BFDBFE]/85">
          {HIGHLIGHTS.map((item) => (
            <div key={item} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Right Authentication Card Panel */}
      <main className="relative flex min-h-dvh flex-col justify-center overflow-hidden bg-[#F3F7FF] px-4 py-8 sm:px-8 sm:py-12 lg:px-10 xl:px-14">
        {/* Soft ambient sky light behind white card */}
        <div
          className="pointer-events-none absolute -top-24 right-[-60px] h-80 w-80 rounded-full bg-[#60A5FA]/18 blur-[95px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-[-60px] h-72 w-72 rounded-full bg-[#2563EB]/10 blur-[95px]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-[464px]">
          {/* Mobile & Tablet Brand Header */}
          <div className="mb-7 flex flex-col items-center text-center lg:hidden animate-nb-fade-up">
            <AuthBrandLogo variant="light" size="md" />
            <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-[#4C5F82]">
              {heroHeadline} <span className="font-semibold text-[#2563EB]">{heroHighlight}</span>
            </p>
          </div>

          {/* Pure White Elevated Auth Card */}
          <section className="animate-nb-fade-up rounded-[24px] border border-[#DCE7FA] bg-white p-6 shadow-[0_22px_54px_rgba(16,42,86,0.08),0_3px_10px_rgba(16,42,86,0.035)] sm:p-9">
            <header className="mb-7">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#EFF5FF] px-3 py-1 text-[11.5px] font-semibold text-[#2563EB] ring-1 ring-[#DBEAFE]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
                {variant === 'login' ? 'Member Access' : 'Get Started Free'}
              </div>
              <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.03em] text-[#14213D] sm:text-[1.92rem]">
                {formTitle}
              </h1>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#52658A]">{formSubtitle}</p>
            </header>

            {children}

            <div className="mt-6 border-t border-[#EDF2FC] pt-5 text-center text-[14px] text-[#52658A]">
              {footer}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
