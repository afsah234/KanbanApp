import type { ReactNode } from 'react'

type AlertProps = {
  tone: 'error' | 'success'
  children: ReactNode
}

export function Alert({ tone, children }: AlertProps) {
  const styles =
    tone === 'error'
      ? 'border-[#f0c8c8] bg-danger-soft text-danger'
      : 'border-[#b7dfc8] bg-moss-soft text-moss'

  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${styles}`}>
      {children}
    </div>
  )
}
