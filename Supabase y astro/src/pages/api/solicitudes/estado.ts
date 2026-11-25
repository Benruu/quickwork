// POST /api/solicitudes/estado — cambia la fase de una solicitud.
// Las reglas (quién puede pasar de qué fase a cuál) viven en la función SQL cambiar_estado()
// de supabase/schema.sql, así no se pueden saltar desde el navegador.
// El paso por_confirmar → confirmado NO está aquí: lo hace el pago (Stripe o simulado).
import type { APIRoute } from 'astro';
import { conAviso, rutaSegura } from '../../../lib/rutas';
import type { EstadoSolicitud } from '../../../lib/tipos';

const AVISO: Partial<Record<EstadoSolicitud, string>> = {
  por_cotizar: 'aceptada',
  denegada: 'denegada',
  cancelada: 'cancelada',
  en_curso: 'llegada',
  completado: 'evidencia',
};

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (!locals.usuario) return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio') ?? '');
  const nuevo = String(form.get('nuevo') ?? '') as EstadoSolicitud;
  const motivo = String(form.get('motivo') ?? '').trim().slice(0, 300);
  const volver = rutaSegura(form.get('volver')) || '/';
  const aviso = form.get('aviso') ? String(form.get('aviso')) : AVISO[nuevo] ?? 'fase';

  const { error } = await locals.sb.rpc('cambiar_estado', { p_folio: folio, p_nuevo: nuevo, p_motivo: motivo || null });
  return redirect(conAviso(volver, aviso, error), 303);
};
