import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase.ts'

export type Profile = {
  id: string
  fullName: string | null
  email: string | null
  avatarUrl: string | null
}

type ProfileRow = {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
}

function metaString(user: User, key: string) {
  const value = user.user_metadata?.[key]
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function profileFromUser(user: User): Profile {
  return {
    id: user.id,
    fullName: metaString(user, 'full_name'),
    email: user.email ?? null,
    avatarUrl: metaString(user, 'avatar_url'),
  }
}

export function isProfileRow(value: unknown): value is ProfileRow {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return typeof row.id === 'string'
}

/**
 * Reads only the signed-in user's row. RLS should also enforce this.
 * Falls back to auth metadata if the profile trigger has not created a row yet.
 */
export async function fetchOwnProfile(user: User): Promise<Profile> {
  const fallback = profileFromUser(user)
  if (!supabase) return fallback

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  if (error || !isProfileRow(data)) return fallback

  return {
    id: data.id,
    fullName: data.full_name?.trim() || fallback.fullName,
    email: data.email?.trim() || fallback.email,
    avatarUrl: data.avatar_url?.trim() || fallback.avatarUrl,
  }
}
