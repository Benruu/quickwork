// Clientes de Supabase para el servidor (páginas, middleware y endpoints de /api).
import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';
import { SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL } from './config';

/**
 * Cliente con la sesión del usuario (lee y escribe las cookies de auth).
 * Respeta las políticas RLS: cada quien ve solo lo que le toca.
 * Se crea uno nuevo por petición.
 */
export function supabaseServidor(request: Request, cookies: AstroCookies) {
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '').map((c) => ({ name: c.name, value: c.value ?? '' }));
      },
      setAll(lista) {
        lista.forEach(({ name, value, options }) => cookies.set(name, value, options));
      },
    },
  });
}

/**
 * Cliente con la llave service_role: se salta RLS.
 * SOLO para el servidor y para tareas de sistema (webhook de Stripe, subir documentos al registrarse).
 */
export function supabaseAdmin() {
  if (!SUPABASE_SERVICE_ROLE_KEY) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el .env');
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
}
