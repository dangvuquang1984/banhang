/**
 * supabaseClient.js
 * Khoi tao Supabase client DUY NHAT cho toan du an.
 * Import file nay o bat ky dau can goi Supabase.
 *
 * Method su dung:
 *   supabase.auth.*          - Authentication (login, logout, session)
 *   supabase.from('table')   - Database query
 *   supabase.storage.*       - File storage
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Thieu VITE_SUPABASE_URL hoac VITE_SUPABASE_ANON_KEY trong .env.local')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
