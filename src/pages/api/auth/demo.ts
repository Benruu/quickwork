// POST /api/auth/demo — entra con una cuenta de ejemplo (solo cuando Supabase NO está configurado).
import type { APIRoute } from 'astro';
import { COOKIE_DEMO } from '../../../lib/auth';
import { PANEL_POR_ROL, usaSupabase } from '../../../lib/config';
import type { Rol } from '../../../lib/tipos';
import { rutaSegura } from '../../../lib/rutas';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (usaSupabase) return redirect('/login', 303);

  const form = await request.formData();
  const rol = String(form.get('rol')) as Rol;
  if (!(rol in PANEL_POR_ROL)) return redirect('/login', 303);

  cookies.set(COOKIE_DEMO, rol, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 8 });
  const siguiente = rutaSegura(form.get('siguiente'));
  const panel = PANEL_POR_ROL[rol];
  return redirect(siguiente.startsWith(panel) ? siguiente : panel, 303);
};
