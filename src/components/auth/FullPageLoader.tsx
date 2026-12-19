type FullPageLoaderProps = {
  label?: string
}

export function FullPageLoader({ label = 'Checking your session' }: FullPageLoaderProps) {
  return (
    <div className="auth-scope grid min-h-dvh place-items-center bg-[#F3F7FF] px-6">
      <div
        className="flex items-center gap-3 rounded-2xl border border-[#DCE7FA] bg-white px-5 py-3.5 text-sm font-semibold text-[#14213D] shadow-[0_12px_30px_rgba(16,42,86,0.08)]"
        role="status"
      >
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#2563EB]" />
        {label}
      </div>
    </div>
  )
}
