import { useState } from 'react'

type PasswordFieldProps = {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  error?: string | null
  autoComplete?: string
  disabled?: boolean
  placeholder?: string
}

export function PasswordField({
  label,
  name,
  value,
  onChange,
  error,
  autoComplete,
  disabled,
  placeholder = 'At least 8 characters',
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const errorId = error ? `${name}-error` : undefined

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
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
          className="w-full rounded-xl border border-line bg-card py-3 pr-16 pl-3.5 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-ember focus:ring-4 focus:ring-ember/15 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          disabled={disabled}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((current) => !current)}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold tracking-wide text-muted uppercase hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember disabled:opacity-50"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
