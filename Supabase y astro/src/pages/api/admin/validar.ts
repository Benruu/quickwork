// POST /api/admin/validar — el admin aprueba o rechaza el registro de un profesionista.
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../../lib/config';
import { supabaseServidor } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const form = await request.formData();
  const aprobar = form.get('decision') === 'aprobar';
  const motivo = String(form.get('motivo') ?? '').trim();
  const id = String(form.get('id'));
  const volver = `/admin/validaciones?id=${id}`;

  if (!aprobar && !motivo) return redirect(`${volver}&aviso=error`, 303);
  if (!usaSupabase) return redirect(`/admin/validaciones?aviso=${aprobar ? 'aprobado' : 'rechazado'}`, 303);

  // La política RLS "admin_actualiza_perfiles" permite este update solo a administradores.
  const { error } = await supabaseServidor(request, cookies)
    .from('perfiles')
    .update({ estado: aprobar ? 'aprobada' : 'rechazada', motivo_rechazo: aprobar ? null : motivo.slice(0, 300) })
    .eq('id', id)
    .eq('rol', 'profesionista');
  return redirect(`/admin/validaciones?aviso=${error ? 'error' : aprobar ? 'aprobado' : 'rechazado'}`, 303);
};
