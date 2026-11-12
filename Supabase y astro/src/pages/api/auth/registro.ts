// POST /api/auth/registro — alta de cliente con Supabase Auth.
// El trigger handle_new_user() (schema.sql) crea su fila en "perfiles" con rol "cliente".
import type { APIRoute } from 'astro';
import { COOKIE_DEMO } from '../../../lib/auth';
import { SITE_URL, usaSupabase } from '../../../lib/config';
import { supabaseServidor } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const contrasena = String(form.get('contrasena') ?? '');
  if (contrasena.length < 8 || contrasena !== form.get('confirmar')) return redirect('/registro?error=contrasena', 303);

  if (!usaSupabase) {
    // Modo demo: entra como la clienta de ejemplo.
    cookies.set(COOKIE_DEMO, 'cliente', { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 8 });
    return redirect('/cliente', 303);
  }

  const supabase = supabaseServidor(request, cookies);
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get('correo')).trim(),
    password: contrasena,
    options: {
      emailRedirectTo: `${SITE_URL}/login`,
      data: { rol: 'cliente', nombre: String(form.get('nombre')).slice(0, 80), telefono: String(form.get('telefono')) },
    },
  });
  if (error) return redirect(`/registro?error=${error.code === 'user_already_exists' ? 'existe' : '1'}`, 303);
  // Si el proyecto pide confirmar el correo, no hay sesión todavía.
  return redirect(data.session ? '/cliente' : '/login?registro=revisa-tu-correo', 303);
};
