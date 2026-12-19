const BLOCKED_PREFIXES = ['/login', '/signup', '/forgot-password', '/reset-password']

export function safeNextPath(value: unknown) {
  if (typeof value !== 'string') return '/dashboard'
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/dashboard'
  if (BLOCKED_PREFIXES.some((prefix) => value === prefix || value.startsWith(`${prefix}?`))) {
    return '/dashboard'
  }
  return value
}
