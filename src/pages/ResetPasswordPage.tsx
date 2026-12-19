import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../components/auth/Alert.tsx'
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { ConfigNotice } from '../components/auth/ConfigNotice.tsx'
import { FullPageLoader } from '../components/auth/FullPageLoader.tsx'
import { PasswordField } from '../components/auth/PasswordField.tsx'
import { SubmitButton } from '../components/auth/SubmitButton.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import { validateConfirm, validatePassword } from '../lib/validation.ts'

export function ResetPasswordPage() {
  const { loading, session, authCallbackError, updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const passwordError = submitted ? validatePassword(password) : null
  const confirmError = submitted ? validateConfirm(password, confirm) : null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (validatePassword(password) || validateConfirm(password, confirm)) return

    setPending(true)
    const error = await updatePassword(password)
    setPending(false)
    if (error) {
      setFormError(error)
      return
    }
    navigate('/dashboard', { replace: true })
  }

  if (loading) return <FullPageLoader label="Confirming your reset link" />

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="This page only updates the password for the account that opened the reset link."
    >
      {!session ? (
        <div className="space-y-4">
          <Alert tone="error">
            {authCallbackError || 'This reset link is invalid or has expired. Request a new one.'}
          </Alert>
          <Link
            to="/forgot-password"
            className="inline-flex w-full items-center justify-center rounded-xl bg-ember px-4 py-3 text-[15px] font-semibold text-white hover:bg-ember-dark"
          >
            Request a new link
          </Link>
        </div>
      ) : (
        <form className="space-y-4" noValidate onSubmit={onSubmit}>
          <ConfigNotice />
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <PasswordField
            label="New password"
            name="password"
            value={password}
            onChange={setPassword}
            error={passwordError}
            autoComplete="new-password"
            disabled={pending}
          />
          <PasswordField
            label="Confirm password"
            name="confirmPassword"
            value={confirm}
            onChange={setConfirm}
            error={confirmError}
            autoComplete="new-password"
            placeholder="Repeat your new password"
            disabled={pending}
          />
          <SubmitButton pending={pending} pendingLabel="Updating password…">
            Update password
          </SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}
