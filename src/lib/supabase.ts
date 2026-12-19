import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const REMEMBER_KEY = 'northboard-remember'
const AUTH_STORAGE_KEY = 'northboard-auth'

export const CONFIG_MESSAGE =
  'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a .env file, then restart the dev server. Use the anon key only — never the service role key.'

function readAuthIntent() {
  if (typeof window === 'undefined') {
    return { arrivedFromRecovery: false, authCallbackError: null as string | null }
  }

  const params = new URLSearchParams(window.location.search)
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const type = params.get('type') ?? hashParams.get('type')
  const hasCredential = params.has('code') || hashParams.has('access_token')
  const onResetPage = window.location.pathname === '/reset-password'

  return {
    arrivedFromRecovery: type === 'recovery' || (onResetPage && hasCredential),
    authCallbackError: params.get('error_description') ?? hashParams.get('error_description'),
  }
}

/** Captured before the client strips tokens from the URL. */
export const authIntent = readAuthIntent()

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export const isSupabaseConfigured = isHttpUrl(supabaseUrl) && supabaseAnonKey.length >= 20

export function getRememberPreference() {
  if (typeof localStorage === 'undefined') return true
  return localStorage.getItem(REMEMBER_KEY) !== '0'
}

export function setRememberPreference(remember: boolean) {
  localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0')
}

function isVerifierKey(key: string) {
  return key.includes('code-verifier')
}

/**
 * Remember me keeps the session in localStorage.
 * Otherwise the session lives in sessionStorage and ends when the browser closes.
 * Password-reset verifiers always stay in localStorage so the email link still works later.
 */
const authStorage = {
  getItem(key: string) {
    if (isVerifierKey(key)) {
      return localStorage.getItem(key) ?? sessionStorage.getItem(key)
    }
    const store = getRememberPreference() ? localStorage : sessionStorage
    return store.getItem(key)
  },
  setItem(key: string, value: string) {
    if (isVerifierKey(key)) {
      localStorage.setItem(key, value)
      sessionStorage.removeItem(key)
      return
    }
    const primary = getRememberPreference() ? localStorage : sessionStorage
    const secondary = primary === localStorage ? sessionStorage : localStorage
    secondary.removeItem(key)
    primary.setItem(key, value)
  },
  removeItem(key: string) {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: authStorage,
        storageKey: AUTH_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null
