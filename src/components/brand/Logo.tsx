type LogoProps = {
  light?: boolean
}

export function Logo({ light = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-ember text-white shadow-[0_8px_20px_rgba(194,77,44,0.28)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="currentColor"
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h3A1.5 1.5 0 0 1 10 5.5v13A1.5 1.5 0 0 1 8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-13Zm6.5 0A1.5 1.5 0 0 1 12 4h.5A1.5 1.5 0 0 1 14 5.5V12a1.5 1.5 0 0 1-1.5 1.5H12A1.5 1.5 0 0 1 10.5 12V5.5Zm6 0A1.5 1.5 0 0 1 18 4h.5A1.5 1.5 0 0 1 20 5.5v7a1.5 1.5 0 0 1-1.5 1.5H18a1.5 1.5 0 0 1-1.5-1.5v-7Z"
          />
        </svg>
      </span>
      <span className={`font-display text-[1.35rem] leading-none font-medium tracking-tight ${light ? 'text-paper' : 'text-ink'}`}>
        Northboard
      </span>
    </div>
  )
}
