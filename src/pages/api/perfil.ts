// POST /api/perfil — guarda los datos del perfil del usuario con sesión.
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL, usaSupabase } from '../../lib/config';
import { supabaseServidor } from '../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const u = locals.usuario;
  if (!u) return redirect('/login', 303);
  const volver = `${PANEL_POR_ROL[u.rol]}/perfil`;
  const form = await request.formData();
  if (!usaSupabase) return redirect(`${volver}?aviso=guardado`, 303);

  const supabase = supabaseServidor(request, cookies);
  const preferencias = Object.fromEntries([...form.keys()].filter((k) => k.startsWith('pref_')).map((k) => [k.slice(5), true]));
  const { error } = await supabase
    .from('perfiles')
    .update({
      nombre: String(form.get('nombre') ?? '').slice(0, 80),
      telefono: String(form.get('telefono') ?? '').slice(0, 20),
      preferencias,
    })
    .eq('id', u.id);
  return redirect(`${volver}?aviso=${error ? 'error' : 'guardado'}`, 303);
};
