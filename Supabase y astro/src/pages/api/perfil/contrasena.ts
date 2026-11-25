// POST /api/perfil/contrasena — el usuario con sesión cambia su contraseña.
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL } from '../../../lib/config';
import { conAviso } from '../../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const u = locals.usuario;
  if (!u) return redirect('/login', 303);
  const volver = `${PANEL_POR_ROL[u.rol]}/perfil`;
  const form = await request.formData();
  const nueva = String(form.get('nueva') ?? '');
  if (nueva.length < 8) return redirect(conAviso(volver, '', { message: 'La contraseña debe tener al menos 8 caracteres' }), 303);
  if (nueva !== form.get('confirmar')) return redirect(conAviso(volver, '', { message: 'Las contraseñas no coinciden' }), 303);

  const { error } = await locals.sb.auth.updateUser({ password: nueva });
  return redirect(conAviso(volver, 'contrasena', error), 303);
};
