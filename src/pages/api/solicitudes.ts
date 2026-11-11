// POST /api/solicitudes — el cliente crea una solicitud (estado inicial: en_espera).
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../lib/config';
import { supabaseServidor } from '../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const usuario = locals.usuario;
  if (!usuario || usuario.rol !== 'cliente') return redirect('/login', 303);

  const form = await request.formData();
  if (!usaSupabase) return redirect('/cliente/solicitudes?enviada=1', 303);

  const supabase = supabaseServidor(request, cookies);
  const { data: solicitud, error } = await supabase
    .from('solicitudes')
    .insert({
      cliente_id: usuario.id, // la política RLS exige que sea el mismo usuario
      profesionista_id: String(form.get('profesionista_id')),
      oficio: String(form.get('oficio')),
      titulo: String(form.get('titulo')).slice(0, 80),
      descripcion: String(form.get('descripcion')).slice(0, 600),
      direccion: String(form.get('direccion')),
      fecha: `${form.get('fecha')}T${form.get('hora')}`,
    })
    .select('id, folio')
    .single();
  if (error || !solicitud) return redirect('/cliente/solicitudes?error=1', 303);

  // Fotos opcionales → Storage (bucket privado "solicitudes"), máx. 10 MB c/u.
  const fotos = form.getAll('fotos').filter((f): f is File => f instanceof File && f.size > 0 && f.size <= 10 * 1024 * 1024);
  for (const foto of fotos) {
    const ruta = `${solicitud.id}/${crypto.randomUUID()}-${foto.name.replace(/[^\w.-]/g, '_')}`;
    const subida = await supabase.storage.from('solicitudes').upload(ruta, foto, { contentType: foto.type });
    if (!subida.error) await supabase.from('solicitud_fotos').insert({ solicitud_id: solicitud.id, ruta, tipo: 'cliente' });
  }

  return redirect(`/cliente/solicitudes?enviada=${solicitud.folio}`, 303);
};
