// POST /api/admin/solicitudes/borrar — el admin borra una solicitud (en cascada: cotización, historial, fotos, calificación).
import type { APIRoute } from 'astro';
import { conAviso } from '../../../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const folio = String((await request.formData()).get('folio'));
  const sb = locals.sb;

  // Borrar también los archivos de Storage (fotos del cliente y evidencias) para no dejar basura.
  const { data: s } = await sb.from('solicitudes').select('id').eq('folio', folio).maybeSingle();
  if (s) {
    for (const bucket of ['solicitudes', 'evidencias']) {
      const { data: archivos } = await sb.storage.from(bucket).list(s.id);
      if (archivos?.length) await sb.storage.from(bucket).remove(archivos.map((a) => `${s.id}/${a.name}`));
    }
  }
  // Política RLS: solo un admin puede borrar.
  const { error, count } = await sb.from('solicitudes').delete({ count: 'exact' }).eq('folio', folio);
  return redirect(conAviso('/admin/solicitudes', 'borrada', error ?? (count ? null : { message: 'No se encontró la solicitud' })), 303);
};
