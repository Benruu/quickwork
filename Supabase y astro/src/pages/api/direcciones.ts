// POST /api/direcciones — el cliente agrega, marca como predeterminada o borra una dirección.
import type { APIRoute } from 'astro';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const u = locals.usuario;
  if (u?.rol !== 'cliente') return redirect('/login', 303);
  const form = await request.formData();
  const accion = String(form.get('accion') ?? 'agregar');
  const id = Number(form.get('id') || 0);
  const volver = '/cliente/perfil';
  const db = locals.sb.from('direcciones');
  // La política RLS "direcciones_propias" solo deja tocar las direcciones propias.

  if (accion === 'borrar') {
    const { error } = await db.delete().eq('id', id);
    return redirect(conAviso(volver, 'borrada', error), 303);
  }
  if (accion === 'predeterminada') {
    await locals.sb.from('direcciones').update({ predeterminada: false }).eq('perfil_id', u.id);
    const { error } = await locals.sb.from('direcciones').update({ predeterminada: true }).eq('id', id);
    return redirect(conAviso(volver, 'direccion', error), 303);
  }

  const calle = String(form.get('calle') ?? '').trim();
  if (!calle) return redirect(conAviso(volver, '', { message: 'Escribe la calle y el número' }), 303);
  const { count } = await locals.sb.from('direcciones').select('id', { count: 'exact', head: true }).eq('perfil_id', u.id);
  const { error } = await db.insert({
    perfil_id: u.id,
    etiqueta: String(form.get('etiqueta') || 'Casa').slice(0, 30),
    calle: calle.slice(0, 120),
    colonia: String(form.get('colonia') ?? '').slice(0, 60) || null,
    alcaldia: String(form.get('alcaldia') ?? '').slice(0, 60) || null,
    cp: String(form.get('cp') ?? '').slice(0, 5) || null,
    indicaciones: String(form.get('indicaciones') ?? '').slice(0, 200) || null,
    predeterminada: !count,
  });
  return redirect(conAviso(volver, 'direccion', error), 303);
};
