import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AuthAlert,
  AuthPasswordField,
  AuthSubmitButton,
  AuthTextField,
} from '../components/auth/AuthFormControls.tsx'
import { AuthSplitShell } from '../components/auth/AuthSplitShell.tsx'
import { ConfigNotice } from '../components/auth/ConfigNotice.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { validateConfirm, validateEmail, validateFullName, validatePassword } from '../lib/validation.ts'

export function SignUpPage() {
  const { signUp } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const nameError = submitted ? validateFullName(fullName) : null
  const emailError = submitted ? validateEmail(email) : null
  const passwordError = submitted ? validatePassword(password) : null
  const confirmError = submitted ? validateConfirm(password, confirm) : null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    setNeedsConfirmation(false)
    if (
      validateFullName(fullName) ||
      validateEmail(email) ||
      validatePassword(password) ||
      validateConfirm(password, confirm)
    ) {
      return
    }

    setPending(true)
    const result = await signUp(fullName, email, password)
    setPending(false)
    if (result.error) {
      setFormError(result.error)
      return
    }
    setNeedsConfirmation(result.needsConfirmation)
  }

  return (
    <AuthSplitShell
      variant="signup"
      heroHeadline="Your Next Big Idea"
      heroHighlight="Starts Here."
      heroDescription="Bring structure to your ambitions. Capture priorities, guide every task through focused stages, and turn consistent momentum into shipped results."
      formTitle="Create Your Account"
      formSubtitle="Build your workspace and make every day productive."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2563EB] transition-colors hover:text-[#102A56] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <ConfigNotice />
        {needsConfirmation ? (
          <AuthAlert tone="success">
            Account created. Check {email.trim()} and confirm your email before signing in.
          </AuthAlert>
        ) : null}
        {formError ? <AuthAlert tone="error">{formError}</AuthAlert> : null}

        <AuthTextField
          label="Full name"
          name="fullName"
          icon="user"
          value={fullName}
          onChange={setFullName}
          error={nameError}
          autoComplete="name"
          placeholder="Avery Chen"
          disabled={pending}
        />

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          disabled={pending}
          showStrengthHint
        />

        <AuthPasswordField
          label="Confirm password"
          name="confirmPassword"
          value={confirm}
          onChange={setConfirm}
          error={confirmError}
          autoComplete="new-password"
          placeholder="Repeat your password"
          disabled={pending}
        />

        <div className="pt-1.5">
          <AuthSubmitButton pending={pending} pendingLabel="Creating account…">
            Create Account
          </AuthSubmitButton>
        </div>
      </form>
    </AuthSplitShell>
  )
}
