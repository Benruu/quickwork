// POST /api/solicitudes — el cliente crea una solicitud (estado inicial: en_espera).
import type { APIRoute } from 'astro';
import { aTimestamp } from '../../lib/formato';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const usuario = locals.usuario;
  if (!usuario || usuario.rol !== 'cliente') return redirect('/login', 303);

  const form = await request.formData();
  const pro = String(form.get('profesionista_id') ?? '');
  const volver = `/cliente/solicitar?pro=${pro}`;
  const fecha = String(form.get('fecha') ?? '');
  const hora = String(form.get('hora') ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) {
    return redirect(conAviso(volver, '', { message: 'Elige la fecha y la hora de la visita' }), 303);
  }
  const cuando = aTimestamp(fecha, hora);
  if (new Date(cuando) < new Date()) return redirect(conAviso(volver, '', { message: 'La fecha de la visita ya pasó' }), 303);

  const supabase = locals.sb;
  const { data: solicitud, error } = await supabase
    .from('solicitudes')
    .insert({
      cliente_id: usuario.id, // la política RLS exige que sea el mismo usuario
      profesionista_id: pro,
      oficio: String(form.get('oficio')),
      titulo: String(form.get('titulo') ?? '').trim().slice(0, 80),
      descripcion: String(form.get('descripcion') ?? '').trim().slice(0, 600),
      direccion: String(form.get('direccion') ?? '').trim().slice(0, 200),
      fecha: cuando,
    })
    .select('id, folio')
    .single();
  if (error || !solicitud) return redirect(conAviso(volver, '', error ?? { message: 'No se pudo crear la solicitud' }), 303);

  // Fotos opcionales → Storage (bucket privado "solicitudes"), máx. 10 MB c/u.
  const fotos = form.getAll('fotos').filter((f): f is File => f instanceof File && f.size > 0 && f.size <= 10 * 1024 * 1024 && ['image/jpeg', 'image/png'].includes(f.type));
  for (const foto of fotos.slice(0, 5)) {
    const ruta = `${solicitud.id}/${crypto.randomUUID()}.${foto.type === 'image/png' ? 'png' : 'jpg'}`;
    const subida = await supabase.storage.from('solicitudes').upload(ruta, foto, { contentType: foto.type });
    if (!subida.error) await supabase.from('solicitud_fotos').insert({ solicitud_id: solicitud.id, ruta, tipo: 'cliente' });
  }

  return redirect(`/cliente/solicitudes?folio=${solicitud.folio}&aviso=enviada`, 303);
};
