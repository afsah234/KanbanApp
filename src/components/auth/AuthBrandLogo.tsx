type AuthBrandLogoProps = {
  variant?: 'dark' | 'light'
  size?: 'md' | 'lg'
}

export function AuthBrandLogo({ variant = 'dark', size = 'md' }: AuthBrandLogoProps) {
  const isDark = variant === 'dark'
  const iconSize = size === 'lg' ? 'h-11 w-11' : 'h-10 w-10'
  const wordmarkSize = size === 'lg' ? 'text-[1.45rem]' : 'text-[1.28rem]'

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <img
        src="/kanban-logo.png"
        alt="Kanban App logo"
        className={`${iconSize} shrink-0 rounded-full object-contain ${
          isDark
            ? 'ring-2 ring-white/20 shadow-[0_10px_26px_rgba(37,99,235,0.45)]'
            : 'ring-1 ring-[#102A56]/10 shadow-[0_8px_20px_rgba(16,42,86,0.18)]'
        }`}
      />

      <span
        className={`${wordmarkSize} leading-none font-bold tracking-[-0.03em] ${
          isDark ? 'text-white' : 'text-[#102A56]'
        }`}
      >
        Kanban{' '}
        <span className={isDark ? 'font-semibold text-[#60A5FA]' : 'font-semibold text-[#2563EB]'}>
          App
        </span>
      </span>
    </div>
  )
}
