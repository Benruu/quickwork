/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_ANON_KEY?: string;
  readonly SUPABASE_SERVICE_ROLE_KEY?: string;
  readonly STRIPE_SECRET_KEY?: string;
  readonly STRIPE_WEBHOOK_SECRET?: string;
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_CUENTAS_PRUEBA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    /** Usuario con sesión. null si no hay sesión. */
    usuario: import('./lib/tipos').UsuarioSesion | null;
    /** Cliente de Supabase con la sesión del usuario (respeta RLS). */
    sb: import('@supabase/supabase-js').SupabaseClient;
  }
}
