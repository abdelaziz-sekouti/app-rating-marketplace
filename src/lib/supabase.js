import { createClient } from '@supabase/supabase-js'

// Hardcoded for static demo since import.meta.env might not work in simple server
const supabaseUrl = 'https://placeholder-project.supabase.co'
const supabaseAnonKey = 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
