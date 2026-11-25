// POST /api/evidencias — el profesionista sube fotos de antes y después; el servicio pasa a "completado".
import type { APIRoute } from 'astro';
import { conAviso } from '../../lib/rutas';

const MAX = 10 * 1024 * 1024;
const fotos = (lista: FormDataEntryValue[]) =>
  lista.filter((f): f is File => f instanceof File && f.size > 0 && f.size <= MAX && ['image/jpeg', 'image/png'].includes(f.type));

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'profesionista') return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio') ?? '');
  const volver = `/profesionista/evidencia?folio=${folio}`;
  const antes = fotos(form.getAll('antes'));
  const despues = fotos(form.getAll('despues'));
  if (!despues.length) return redirect(conAviso(volver, '', { message: 'Agrega al menos una foto del resultado (después), en JPG o PNG de hasta 10 MB' }), 303);

  const supabase = locals.sb;
  const { data: s } = await supabase.from('solicitudes').select('id').eq('folio', folio).maybeSingle();
  if (!s) return redirect(conAviso(volver, '', { message: 'Solicitud no encontrada' }), 303);

  const descripcion = String(form.get('descripcion') ?? '').slice(0, 600);
  for (const [tipo, lista] of [['antes', antes], ['despues', despues]] as const) {
    for (const foto of lista) {
      // Ruta: <id de la solicitud>/<tipo>-<uuid>.jpg — la política de Storage revisa la carpeta.
      const ruta = `${s.id}/${tipo}-${crypto.randomUUID()}.${foto.type === 'image/png' ? 'png' : 'jpg'}`;
      const { error } = await supabase.storage.from('evidencias').upload(ruta, foto, { contentType: foto.type });
      if (error) return redirect(conAviso(volver, '', error), 303);
      await supabase.from('evidencias').insert({ solicitud_id: s.id, tipo, ruta, descripcion });
    }
  }
  const { error } = await supabase.rpc('cambiar_estado', { p_folio: folio, p_nuevo: 'completado', p_motivo: 'Evidencia enviada' });
  return redirect(conAviso(error ? volver : '/profesionista', 'evidencia', error), 303);
};
