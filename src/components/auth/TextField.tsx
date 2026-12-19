type TextFieldProps = {
  label: string
  name: string
  type?: 'text' | 'email'
  value: string
  onChange: (value: string) => void
  error?: string | null
  autoComplete?: string
  placeholder?: string
  disabled?: boolean
}

export function TextField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  disabled,
}: TextFieldProps) {
  const errorId = error ? `${name}-error` : undefined

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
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
        className="w-full rounded-xl border border-line bg-card px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-ember focus:ring-4 focus:ring-ember/15 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
