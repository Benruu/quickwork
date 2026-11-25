// POST /api/calificaciones — el cliente califica un servicio completado (una sola vez).
import type { APIRoute } from 'astro';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'cliente') return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio') ?? '');
  const volver = `/cliente/historial?folio=${folio}`;
  const estrellas = Number(form.get('estrellas'));
  if (!(estrellas >= 1 && estrellas <= 5)) return redirect(conAviso(volver, '', { message: 'Elige de 1 a 5 estrellas' }), 303);

  // La función SQL valida que el servicio sea del cliente y esté completado;
  // la restricción UNIQUE evita calificar dos veces.
  const { error } = await locals.sb.rpc('calificar_servicio', {
    p_folio: folio,
    p_estrellas: estrellas,
    p_puntual: form.has('puntual'),
    p_trabajo_limpio: form.has('trabajo_limpio'),
    p_precio_claro: form.has('precio_claro'),
    p_comentario: String(form.get('comentario') ?? '').slice(0, 500),
  });
  const msg = error?.code === '23505' ? { message: 'Este servicio ya fue calificado' } : error;
  return redirect(conAviso(volver, 'calificada', msg), 303);
};
