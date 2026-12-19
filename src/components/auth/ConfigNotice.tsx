import { Alert } from './Alert.tsx'
import { useAuth } from '../../context/AuthContext.tsx'
import { CONFIG_MESSAGE } from '../../lib/supabase.ts'

export function ConfigNotice() {
  const { configured } = useAuth()
  if (configured) return null
  return <Alert tone="error">{CONFIG_MESSAGE}</Alert>
}
