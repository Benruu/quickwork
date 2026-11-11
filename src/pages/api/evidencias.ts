// POST /api/evidencias — el profesionista sube fotos de antes y después; el servicio pasa a "completado".
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../lib/config';
import { supabaseServidor } from '../../lib/supabase';

const MAX = 10 * 1024 * 1024;
const fotos = (lista: FormDataEntryValue[]) =>
  lista.filter((f): f is File => f instanceof File && f.size > 0 && f.size <= MAX && ['image/jpeg', 'image/png'].includes(f.type));

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  if (locals.usuario?.rol !== 'profesionista') return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio'));
  const antes = fotos(form.getAll('antes'));
  const despues = fotos(form.getAll('despues'));

  if (!usaSupabase) return redirect('/profesionista/evidencia?aviso=evidencia', 303);
  if (!antes.length || !despues.length) return redirect('/profesionista/evidencia?aviso=error', 303);

  const supabase = supabaseServidor(request, cookies);
  const { data: s } = await supabase.from('solicitudes').select('id').eq('folio', folio).single();
  if (!s) return redirect('/profesionista/evidencia?aviso=error', 303);

  const descripcion = String(form.get('descripcion') ?? '').slice(0, 600);
  for (const [tipo, lista] of [['antes', antes], ['despues', despues]] as const) {
    for (const foto of lista) {
      const ruta = `${s.id}/${tipo}-${crypto.randomUUID()}.${foto.type === 'image/png' ? 'png' : 'jpg'}`;
      const { error } = await supabase.storage.from('evidencias').upload(ruta, foto, { contentType: foto.type });
      if (!error) await supabase.from('evidencias').insert({ solicitud_id: s.id, tipo, ruta, descripcion });
    }
  }
  const { error } = await supabase.rpc('cambiar_estado', { p_folio: folio, p_nuevo: 'completado', p_motivo: null });
  return redirect(`/profesionista?aviso=${error ? 'error' : 'evidencia'}`, 303);
};
