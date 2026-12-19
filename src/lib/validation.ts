const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateFullName(name: string) {
  const value = name.trim()
  if (!value) return 'Full name is required.'
  if (value.length < 2) return 'Enter your full name.'
  if (value.length > 80) return 'Full name must be 80 characters or fewer.'
  return null
}

export function validateEmail(email: string) {
  const value = email.trim()
  if (!value) return 'Email is required.'
  if (!EMAIL_PATTERN.test(value)) return 'Enter a valid email address.'
  return null
}

export function validatePassword(password: string) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least one letter and one number.'
  }
  return null
}

export function validateRequiredPassword(password: string) {
  if (!password) return 'Password is required.'
  return null
}

export function validateConfirm(password: string, confirm: string) {
  if (!confirm) return 'Confirm your password.'
  if (password !== confirm) return 'Passwords do not match.'
  return null
}
