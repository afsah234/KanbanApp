type AuthFailure = {
  message: string
  code?: string
}

export function mapAuthError(error: AuthFailure) {
  const code = error.code ?? ''
  const message = error.message.toLowerCase()

  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Could not reach Supabase. Check your connection and project URL.'
  }

  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return 'Email or password is incorrect.'
  }

  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Confirm your email before signing in. Check your inbox for the verification link.'
  }

  if (
    code === 'user_already_exists' ||
    message.includes('already registered') ||
    message.includes('already been registered') ||
    message.includes('user already exists')
  ) {
    return 'An account with this email already exists. Try signing in.'
  }

  if (
    code === 'weak_password' ||
    message.includes('weak password') ||
    message.includes('pwned') ||
    message.includes('leaked') ||
    (message.includes('password') && (message.includes('at least') || message.includes('should contain')))
  ) {
    return 'Choose a stronger password. Use at least 8 characters, with a letter and a number.'
  }

  if (code === 'over_request_rate_limit' || message.includes('rate limit') || message.includes('too many')) {
    return 'Too many attempts. Wait a moment and try again.'
  }

  if (code === 'validation_failed' || message.includes('unable to validate email') || message.includes('invalid email')) {
    return 'Enter a valid email address.'
  }

  if (message.includes('password should be different') || code === 'same_password') {
    return 'Choose a password you have not used before.'
  }

  if (message.includes('auth session missing') || code === 'session_not_found') {
    return 'This reset link is invalid or has expired. Request a new one.'
  }

  return error.message
}
