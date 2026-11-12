// POST /api/calificaciones — el cliente califica un servicio completado (una sola vez).
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../lib/config';
import { supabaseServidor } from '../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  if (locals.usuario?.rol !== 'cliente') return redirect('/login', 303);
  const form = await request.formData();
  const estrellas = Number(form.get('estrellas'));
  if (!(estrellas >= 1 && estrellas <= 5)) return redirect('/cliente/historial?aviso=error', 303);
  if (!usaSupabase) return redirect('/cliente/historial?aviso=calificada', 303);

  const supabase = supabaseServidor(request, cookies);
  // La función SQL valida que el servicio sea del cliente y esté completado,
  // y la restricción UNIQUE evita calificar dos veces.
  const { error } = await supabase.rpc('calificar_servicio', {
    p_folio: String(form.get('folio')),
    p_estrellas: estrellas,
    p_puntual: form.has('puntual'),
    p_trabajo_limpio: form.has('trabajo_limpio'),
    p_precio_claro: form.has('precio_claro'),
    p_comentario: String(form.get('comentario') ?? '').slice(0, 500),
  });
  return redirect(`/cliente/historial?aviso=${error ? 'error' : 'calificada'}`, 303);
};
