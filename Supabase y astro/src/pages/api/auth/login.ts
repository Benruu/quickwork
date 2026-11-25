// POST /api/auth/login — inicia sesión con correo y contraseña (Supabase Auth).
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL } from '../../../lib/config';
import { rutaSegura } from '../../../lib/rutas';
import type { Rol } from '../../../lib/tipos';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const form = await request.formData();
  const correo = String(form.get('correo') ?? '').trim().toLowerCase();
  const contrasena = String(form.get('contrasena') ?? '');
  const siguiente = rutaSegura(form.get('siguiente'));
  const supabase = locals.sb;

  const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  if (error || !data.user) return redirect(`/login?error=1&correo=${encodeURIComponent(correo)}`, 303);

  const { data: perfil } = await supabase.from('perfiles').select('rol, estado, motivo_rechazo').eq('id', data.user.id).single();
  if (!perfil) return redirect('/login?error=1', 303);

  if (perfil.estado === 'suspendida') {
    await supabase.auth.signOut();
    return redirect('/login?error=suspendida', 303);
  }
  // Un profesionista sin aprobar ve el estado de su registro (en revisión o rechazado con motivo).
  if (perfil.rol === 'profesionista' && perfil.estado !== 'aprobada') {
    await supabase.auth.signOut();
    const q = new URLSearchParams({ estado: perfil.estado, motivo: perfil.motivo_rechazo ?? '' });
    return redirect(`/registro/enviado?${q}`, 303);
  }

  const panel = PANEL_POR_ROL[perfil.rol as Rol];
  return redirect(siguiente.startsWith(panel) ? siguiente : panel, 303);
};
