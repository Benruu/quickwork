// POST /api/perfil/contrasena — el usuario con sesión cambia su contraseña.
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL, usaSupabase } from '../../../lib/config';
import { supabaseServidor } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const u = locals.usuario;
  if (!u) return redirect('/login', 303);
  const volver = `${PANEL_POR_ROL[u.rol]}/perfil`;
  const form = await request.formData();
  const nueva = String(form.get('nueva') ?? '');
  if (nueva.length < 8 || nueva !== form.get('confirmar')) return redirect(`${volver}?aviso=error`, 303);
  if (!usaSupabase) return redirect(`${volver}?aviso=guardado`, 303);

  const { error } = await supabaseServidor(request, cookies).auth.updateUser({ password: nueva });
  return redirect(`${volver}?aviso=${error ? 'error' : 'guardado'}`, 303);
};
