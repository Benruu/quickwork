// POST /api/admin/solicitudes/borrar — el admin borra una solicitud (y en cascada su cotización, fotos y calificación).
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../../../lib/config';
import { supabaseServidor } from '../../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const folio = String((await request.formData()).get('folio'));
  if (!usaSupabase) return redirect('/admin/solicitudes?aviso=borrada', 303);

  // Política RLS: solo admin puede borrar. Ojo: los archivos en Storage NO se borran solos;
  // si hace falta, listarlos con storage.from('solicitudes').list(id) y quitarlos con .remove().
  const { error } = await supabaseServidor(request, cookies).from('solicitudes').delete().eq('folio', folio);
  return redirect(`/admin/solicitudes?aviso=${error ? 'error' : 'borrada'}`, 303);
};
