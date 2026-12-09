// Escrito à mão a partir de supabase/migrations enquanto o projeto Supabase não existe.
// Assim que existir, substitua pela saída de:
//   npx supabase gen types typescript --project-id <id> > src/shared/infrastructure/supabase/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      user_roles: {
        Row: {
          user_id: string
          role: Database['public']['Enums']['app_role']
          created_at: string
        }
        Insert: {
          user_id: string
          role?: Database['public']['Enums']['app_role']
          created_at?: string
        }
        Update: {
          user_id?: string
          role?: Database['public']['Enums']['app_role']
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: {
      app_role: 'admin' | 'operacional'
    }
    CompositeTypes: { [_ in never]: never }
  }
}
