import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AuthAlert,
  AuthPasswordField,
  AuthSubmitButton,
  AuthTextField,
} from '../components/auth/AuthFormControls.tsx'
import { AuthSplitShell } from '../components/auth/AuthSplitShell.tsx'
import { ConfigNotice } from '../components/auth/ConfigNotice.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { getRememberPreference } from '../lib/supabase.ts'
import { validateEmail, validateRequiredPassword } from '../lib/validation.ts'

export function LoginPage() {
  const { signIn } = useAuth()
  const location = useLocation()
  const confirmed = Boolean((location.state as { confirmed?: boolean } | null)?.confirmed)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(getRememberPreference)
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const emailError = submitted ? validateEmail(email) : null
  const passwordError = submitted ? validateRequiredPassword(password) : null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (validateEmail(email) || validateRequiredPassword(password)) return

    setPending(true)
    const error = await signIn(email, password, remember)
    setPending(false)
    if (error) setFormError(error)
  }

  return (
    <AuthSplitShell
      variant="login"
      heroHeadline="Turn Your Ideas Into"
      heroHighlight="Progress."
      heroDescription="Organize tasks visually, manage ambitious projects effortlessly, and keep your daily focus aligned from planning to completion."
      formTitle="Welcome Back!"
      formSubtitle="Your workspace is waiting for you."
      footer={
        <>
          Don&apos;t have an account yet?{' '}
          <Link
            to="/signup"
            className="font-semibold text-[#2563EB] transition-colors hover:text-[#102A56] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <ConfigNotice />
        {confirmed ? <AuthAlert tone="success">Email confirmed. Sign in to continue.</AuthAlert> : null}
        {formError ? <AuthAlert tone="error">{formError}</AuthAlert> : null}

        <AuthTextField
          label="Email address"
          name="email"
          type="email"
          icon="mail"
          value={email}
          onChange={setEmail}
          error={emailError}
          autoComplete="email"
          placeholder="you@company.com"
          disabled={pending}
        />

        <AuthPasswordField
          label="Password"
          name="password"
          value={password}
          onChange={setPassword}
          error={passwordError}
          autoComplete="current-password"
          placeholder="Enter your password"
          disabled={pending}
        />

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="group inline-flex cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-[#334669] select-none">
            <input
              type="checkbox"
              checked={remember}
              disabled={pending}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-[#C7D7F2] accent-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            />
            <span className="transition-colors group-hover:text-[#14213D]">Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="text-[13.5px] font-semibold text-[#2563EB] transition-colors hover:text-[#102A56] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Forgot password?
          </Link>
        </div>

        <div className="pt-1.5">
          <AuthSubmitButton pending={pending} pendingLabel="Logging in…">
            Log In
          </AuthSubmitButton>
        </div>
      </form>
    </AuthSplitShell>
  )
}
