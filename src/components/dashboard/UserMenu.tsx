import { useEffect, useRef, useState } from 'react'
import { initials } from '../../lib/user.ts'

type UserMenuProps = {
  fullName: string
  email: string
  avatarUrl: string | null
  pending: boolean
  onLogout: () => void
}

export function UserMenu({ fullName, email, avatarUrl, pending, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const showImage = Boolean(avatarUrl) && !imageFailed
  const mark = initials(fullName, email)

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex items-center gap-2.5 rounded-xl border border-[#DCE7FA] bg-white py-1.5 pr-2.5 pl-1.5 text-left shadow-[0_2px_10px_rgba(16,42,86,0.04)] transition hover:border-[#93C5FD] hover:bg-[#F8FAFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
      >
        <Avatar showImage={showImage} avatarUrl={avatarUrl} mark={mark} onError={() => setImageFailed(true)} />
        <span className="hidden min-w-0 md:block">
          <span className="block max-w-36 truncate text-[13px] font-semibold text-[#14213D]">{fullName}</span>
          <span className="block max-w-36 truncate text-[11px] text-[#64789E]">{email}</span>
        </span>
        <svg
          viewBox="0 0 16 16"
          className={`hidden h-4 w-4 text-[#64789E] transition-transform md:block ${open ? 'rotate-180' : ''}`}
          fill="none"
          aria-hidden="true"
        >
          <path d="M4.5 6.5L8 10L11.5 6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          className="animate-nb-fade-up absolute right-0 z-30 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[#DCE7FA] bg-white p-3 shadow-[0_22px_54px_rgba(16,42,86,0.16)]"
        >
          <div className="flex items-center gap-3 rounded-xl bg-[#F3F7FF] p-2.5">
            <Avatar showImage={showImage} avatarUrl={avatarUrl} mark={mark} onError={() => setImageFailed(true)} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold text-[#14213D]">{fullName}</p>
              <p className="truncate text-[12px] text-[#52658A]">{email}</p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between px-1.5 text-[11.5px] font-medium text-[#64789E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Signed in
            </span>
          </div>

          <button
            type="button"
            role="menuitem"
            disabled={pending}
            onClick={onLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102A56] px-3.5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#193C78] disabled:opacity-60"
          >
            <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M7 15H4.2C3.5 15 3 14.5 3 13.8V4.2C3 3.5 3.5 3 4.2 3H7M11.8 12.2L15 9L11.8 5.8M15 9H7"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {pending ? 'Signing out…' : 'Log out'}
          </button>
        </div>
      ) : null}
    </div>
  )
}

function Avatar({
  showImage,
  avatarUrl,
  mark,
  onError,
}: {
  showImage: boolean
  avatarUrl: string | null
  mark: string
  onError: () => void
}) {
  if (showImage && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt=""
        onError={onError}
        className="size-8 rounded-lg object-cover ring-1 ring-[#DCE7FA]"
      />
    )
  }

  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#102A56] to-[#2563EB] text-[11.5px] font-bold tracking-wide text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)]">
      {mark}
    </span>
  )
}
