import { useState, type ReactNode } from 'react'

type AuthAlertProps = {
  tone: 'error' | 'success'
  children: ReactNode
}

export function AuthAlert({ tone, children }: AuthAlertProps) {
  const isError = tone === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13.5px] leading-relaxed font-medium ${
        isError
          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
          : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#102A56]'
      }`}
    >
      <span className="mt-0.5 shrink-0" aria-hidden="true">
        {isError ? (
          <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#DC2626]" fill="none">
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path d="M10 6.5V10.5M10 13.5H10.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#2563EB]" fill="none">
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M6.8 10.2L9 12.4L13.5 7.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <div>{children}</div>
    </div>
  )
}

type AuthTextFieldProps = {
  label: string
  name: string
  type?: 'text' | 'email'
  icon?: 'mail' | 'user'
  value: string
  onChange: (value: string) => void
  error?: string | null
  autoComplete?: string
  placeholder?: string
  disabled?: boolean
}

export function AuthTextField({
  label,
  name,
  type = 'text',
  icon,
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  disabled,
}: AuthTextFieldProps) {
  const errorId = error ? `${name}-error` : undefined

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-[13.5px] font-semibold text-[#14213D]">
        {label}
      </label>
      <div className="group relative">
        {icon ? (
          <span
            className={`pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 transition-colors ${
              error
                ? 'text-[#DC2626]'
                : 'text-[#7C8FB3] group-focus-within:text-[#2563EB]'
            }`}
            aria-hidden="true"
          >
            {icon === 'mail' ? <MailIcon /> : <UserIcon />}
          </span>
        ) : null}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder={placeholder}
          spellCheck={type === 'email' ? false : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-xl border bg-white py-3 pr-3.5 text-[14.5px] text-[#14213D] outline-none transition-all duration-200 placeholder:text-[#94A3C0] disabled:cursor-not-allowed disabled:bg-[#F8FAFF] disabled:opacity-60 ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-[#FCA5A5] bg-[#FEF2F2]/40 focus:border-[#DC2626] focus:ring-4 focus:ring-[#DC2626]/12'
              : 'border-[#D6E3F8] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14'
          }`}
        />
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626]">
          <span className="h-1 w-1 rounded-full bg-[#DC2626]" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

type AuthPasswordFieldProps = {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  error?: string | null
  autoComplete?: string
  disabled?: boolean
  placeholder?: string
  showStrengthHint?: boolean
}

export function AuthPasswordField({
  label,
  name,
  value,
  onChange,
  error,
  autoComplete,
  disabled,
  placeholder = 'At least 8 characters',
  showStrengthHint = false,
}: AuthPasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const errorId = error ? `${name}-error` : undefined

  const hasLength = value.length >= 8
  const hasLetter = /[A-Za-z]/.test(value)
  const hasNumber = /\d/.test(value)

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-[13.5px] font-semibold text-[#14213D]">
        {label}
      </label>
      <div className="group relative">
        <span
          className={`pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 transition-colors ${
            error ? 'text-[#DC2626]' : 'text-[#7C8FB3] group-focus-within:text-[#2563EB]'
          }`}
          aria-hidden="true"
        >
          <LockIcon />
        </span>
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-xl border bg-white py-3 pr-11 pl-10 text-[14.5px] text-[#14213D] outline-none transition-all duration-200 placeholder:text-[#94A3C0] disabled:cursor-not-allowed disabled:bg-[#F8FAFF] disabled:opacity-60 ${
            error
              ? 'border-[#FCA5A5] bg-[#FEF2F2]/40 focus:border-[#DC2626] focus:ring-4 focus:ring-[#DC2626]/12'
              : 'border-[#D6E3F8] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14'
          }`}
        />
        <button
          type="button"
          disabled={disabled}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((current) => !current)}
          className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#64789E] transition-colors hover:bg-[#EFF5FF] hover:text-[#102A56] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] disabled:opacity-50"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>

      {showStrengthHint && value.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] font-medium">
          <RequirementPill met={hasLength} label="8+ chars" />
          <RequirementPill met={hasLetter} label="1 letter" />
          <RequirementPill met={hasNumber} label="1 number" />
        </div>
      ) : null}

      {error ? (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626]">
          <span className="h-1 w-1 rounded-full bg-[#DC2626]" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

function RequirementPill({ met, label }: { met: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors ${
        met
          ? 'bg-[#EFF6FF] text-[#2563EB] ring-1 ring-[#BFDBFE]'
          : 'bg-[#F3F7FF] text-[#6E80A3]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${met ? 'bg-[#2563EB]' : 'bg-[#B4C4E0]'}`}
        aria-hidden="true"
      />
      {label}
    </span>
  )
}

type AuthSubmitButtonProps = {
  pending: boolean
  pendingLabel: string
  children: ReactNode
}

export function AuthSubmitButton({ pending, pendingLabel, children }: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] px-4 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#2B6BF3] hover:to-[#1E40AF] hover:shadow-[0_14px_30px_rgba(37,99,235,0.36)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
    >
      {pending ? (
        <>
          <Spinner />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          <svg
            viewBox="0 0 18 18"
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.75 9H14.25M14.25 9L9.75 4.5M14.25 9L9.75 13.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}
    </button>
  )
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.28" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none">
      <rect x="2.75" y="4.5" width="14.5" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3.5 6L10 10.6L16.5 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none">
      <circle cx="10" cy="6.75" r="3.25" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M4.25 16.25C4.8 13.4 7.1 11.75 10 11.75C12.9 11.75 15.2 13.4 15.75 16.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none">
      <rect x="4" y="8.75" width="12" height="8.25" rx="2.25" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6.75 8.75V6.5C6.75 4.7 8.2 3.25 10 3.25C11.8 3.25 13.25 4.7 13.25 6.5V8.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none">
      <path
        d="M2.25 10C3.7 6.7 6.55 4.75 10 4.75C13.45 4.75 16.3 6.7 17.75 10C16.3 13.3 13.45 15.25 10 15.25C6.55 15.25 3.7 13.3 2.25 10Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none">
      <path
        d="M3.25 3.25L16.75 16.75M8.45 8.45A2.4 2.4 0 0 0 11.55 11.55M5.6 5.95C4.15 6.95 3.05 8.3 2.25 10C3.7 13.3 6.55 15.25 10 15.25C11.55 15.25 13 14.85 14.2 14.15M8.25 4.95C8.82 4.82 9.4 4.75 10 4.75C13.45 4.75 16.3 6.7 17.75 10C17.2 11.25 16.45 12.3 15.55 13.15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
