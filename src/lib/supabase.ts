import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const hasSupabaseKeys = Boolean(url && anonKey)
export const supabase: SupabaseClient | null = hasSupabaseKeys
  ? createClient(url!, anonKey!)
  : null

if (!hasSupabaseKeys && import.meta.env.DEV) {
  console.info('Birthday app running with localStorage only.')
}
