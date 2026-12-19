import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { mapAuthError } from '../lib/auth-errors.ts'
import { fetchOwnProfile, type Profile } from '../lib/profile.ts'
import {
  authIntent,
  CONFIG_MESSAGE,
  getRememberPreference,
  isSupabaseConfigured,
  setRememberPreference,
  supabase,
} from '../lib/supabase.ts'

function toAuthMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    const code = 'code' in error && typeof error.code === 'string' ? error.code : undefined
    return mapAuthError({ message: error.message, code })
  }
  return 'Something went wrong. Try again.'
}

type SignUpResult = {
  error: string | null
  needsConfirmation: boolean
}

type AuthContextValue = {
  configured: boolean
  loading: boolean
  session: Session | null
  profile: Profile | null
  isRecovery: boolean
  authCallbackError: string | null
  signIn: (email: string, password: string, remember: boolean) => Promise<string | null>
  signUp: (fullName: string, email: string, password: string) => Promise<SignUpResult>
  signOut: () => Promise<string | null>
  requestPasswordReset: (email: string) => Promise<string | null>
  updatePassword: (password: string) => Promise<string | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function redirectTo(path: string) {
  return `${window.location.origin}${path}`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [isRecovery, setIsRecovery] = useState(authIntent.arrivedFromRecovery)

  useEffect(() => {
    if (!supabase) return

    let active = true
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') setIsRecovery(true)
      if (event === 'SIGNED_OUT') setIsRecovery(false)
      setLoading(false)
    })

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(data.session)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const user = session?.user
    if (!user) return

    let cancelled = false
    fetchOwnProfile(user).then((next) => {
      if (!cancelled) setProfile(next)
    })

    return () => {
      cancelled = true
    }
  }, [session?.user])

  useEffect(() => {
    if (!session?.user) setProfile(null)
  }, [session?.user])

  const signIn = useCallback(async (email: string, password: string, remember: boolean) => {
    if (!supabase) return CONFIG_MESSAGE
    const previous = getRememberPreference()
    setRememberPreference(remember)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        setRememberPreference(previous)
        return mapAuthError(error)
      }
      return null
    } catch (error) {
      setRememberPreference(previous)
      return toAuthMessage(error)
    }
  }, [])

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    if (!supabase) return { error: CONFIG_MESSAGE, needsConfirmation: false }

    setRememberPreference(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: redirectTo('/dashboard'),
        },
      })

      if (error) return { error: mapAuthError(error), needsConfirmation: false }

      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        return {
          error: 'An account with this email already exists. Try signing in.',
          needsConfirmation: false,
        }
      }

      return { error: null, needsConfirmation: !data.session }
    } catch (error) {
      return { error: toAuthMessage(error), needsConfirmation: false }
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return CONFIG_MESSAGE
    try {
      const { error } = await supabase.auth.signOut()
      if (error) return mapAuthError(error)
      setSession(null)
      setProfile(null)
      return null
    } catch (error) {
      return toAuthMessage(error)
    }
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabase) return CONFIG_MESSAGE
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectTo('/reset-password'),
      })
      return error ? mapAuthError(error) : null
    } catch (error) {
      return toAuthMessage(error)
    }
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) return CONFIG_MESSAGE
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) return mapAuthError(error)
      setIsRecovery(false)
      return null
    } catch (error) {
      return toAuthMessage(error)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      profile,
      isRecovery,
      authCallbackError: authIntent.authCallbackError,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
    }),
    [
      loading,
      session,
      profile,
      isRecovery,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
