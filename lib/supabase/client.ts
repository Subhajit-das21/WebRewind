import { createClient } from '@supabase/supabase-js'

let supabaseBrowserClient: ReturnType<typeof createClient> | undefined

export const getSupabaseBrowserClient = () => {
  if (supabaseBrowserClient) return supabaseBrowserClient
  
  supabaseBrowserClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  return supabaseBrowserClient
}
