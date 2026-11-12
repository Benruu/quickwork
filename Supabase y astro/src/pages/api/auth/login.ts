// POST /api/auth/login — inicia sesión con correo y contraseña (Supabase Auth).
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL, usaSupabase } from '../../../lib/config';
import { supabaseServidor } from '../../../lib/supabase';
import { rutaSegura } from '../../../lib/rutas';
import type { Rol } from '../../../lib/tipos';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const correo = String(form.get('correo') ?? '').trim();
  const contrasena = String(form.get('contrasena') ?? '');
  const siguiente = rutaSegura(form.get('siguiente'));

  if (!usaSupabase) return redirect('/login?error=demo', 303);

  const supabase = supabaseServidor(request, cookies);
  const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  if (error || !data.user) return redirect(`/login?error=1&correo=${encodeURIComponent(correo)}`, 303);

  const { data: perfil } = await supabase.from('perfiles').select('rol, estado').eq('id', data.user.id).single();
  if (!perfil) return redirect('/login?error=1', 303);

  if (perfil.estado === 'suspendida') {
    await supabase.auth.signOut();
    return redirect('/login?error=suspendida', 303);
  }
  // Un profesionista sin aprobar ve la pantalla de "registro en revisión".
  if (perfil.rol === 'profesionista' && perfil.estado !== 'aprobada') {
    return redirect('/registro/enviado', 303);
  }

  const panel = PANEL_POR_ROL[perfil.rol as Rol];
  return redirect(siguiente.startsWith(panel) ? siguiente : panel, 303);
};
