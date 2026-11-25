// POST /api/admin/validar — el admin aprueba o rechaza el registro de un profesionista.
import type { APIRoute } from 'astro';
import { conAviso } from '../../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const form = await request.formData();
  const aprobar = form.get('decision') === 'aprobar';
  const motivo = String(form.get('motivo') ?? '').trim();
  const id = String(form.get('id'));

  if (!aprobar && !motivo) return redirect(conAviso(`/admin/validaciones?id=${id}`, '', { message: 'Escribe el motivo del rechazo' }), 303);

  // La política RLS "admin_actualiza_perfiles" permite este update solo a administradores.
  const { error } = await locals.sb
    .from('perfiles')
    .update({ estado: aprobar ? 'aprobada' : 'rechazada', motivo_rechazo: aprobar ? null : motivo.slice(0, 300) })
    .eq('id', id)
    .eq('rol', 'profesionista');
  return redirect(conAviso('/admin/validaciones', aprobar ? 'aprobado' : 'rechazado', error), 303);
};
