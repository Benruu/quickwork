// POST /api/avances — el profesionista publica cómo va el servicio en curso (lo ve el cliente en Seguimiento).
import type { APIRoute } from 'astro';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'profesionista') return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio') ?? '');
  const volver = `/profesionista/evidencia?folio=${folio}`;
  const mensaje = String(form.get('mensaje') ?? '').trim().slice(0, 400);
  const avance = Math.min(100, Math.max(0, Math.round(Number(form.get('avance') ?? 0))));
  const fin = String(form.get('fin_estimado') ?? '');
  if (!mensaje) return redirect(conAviso(volver, '', { message: 'Escribe el mensaje del avance' }), 303);

  const { data: s } = await locals.sb.from('solicitudes').select('id').eq('folio', folio).maybeSingle();
  if (!s) return redirect(conAviso(volver, '', { message: 'Solicitud no encontrada' }), 303);
  // La política RLS "avances_alta" solo deja publicar al profesionista asignado y con el servicio en curso.
  const { error } = await locals.sb.from('avances').insert({ solicitud_id: s.id, mensaje, avance, fin_estimado: /^\d{2}:\d{2}$/.test(fin) ? fin : null });
  return redirect(conAviso(volver, 'avance', error), 303);
};
