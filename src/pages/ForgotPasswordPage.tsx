import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/auth/Alert.tsx'
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { ConfigNotice } from '../components/auth/ConfigNotice.tsx'
import { SubmitButton } from '../components/auth/SubmitButton.tsx'
import { TextField } from '../components/auth/TextField.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { validateEmail } from '../lib/validation.ts'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const emailError = submitted ? validateEmail(email) : null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (validateEmail(email)) return

    setPending(true)
    const error = await requestPasswordReset(email)
    setPending(false)
    if (error) {
      setFormError(error)
      return
    }
    setSent(true)
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We will email you a link that opens a secure page to choose a new password."
    >
      {sent ? (
        <div className="space-y-4">
          <Alert tone="success">
            If an account exists for {email.trim()}, a reset link is on its way. Open it in this browser.
          </Alert>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-ember px-4 py-3 text-[15px] font-semibold text-white hover:bg-ember-dark"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <form className="space-y-4" noValidate onSubmit={onSubmit}>
          <ConfigNotice />
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <TextField
            label="Email address"
            name="email"
            type="email"
            value={email}
            onChange={setEmail}
            error={emailError}
            autoComplete="email"
            placeholder="you@company.com"
            disabled={pending}
          />
          <SubmitButton pending={pending} pendingLabel="Sending link…">
            Send reset link
          </SubmitButton>
        </form>
      )}
      {!sent ? (
        <p className="mt-6 text-sm text-muted">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-ember hover:text-ember-dark">
            Sign in
          </Link>
        </p>
      ) : null}
    </AuthLayout>
  )
}
