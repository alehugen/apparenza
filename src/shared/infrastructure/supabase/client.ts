import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Único cliente do projeto. `null` enquanto o .env não tiver URL e chave (o app roda em modo demonstração). */
export const supabase = url && key ? createClient<Database>(url, key) : null
