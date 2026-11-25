// POST /api/perfil — guarda los datos del perfil del usuario con sesión (y su foto, si subió una).
import type { APIRoute } from 'astro';
import { PANEL_POR_ROL } from '../../lib/config';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const u = locals.usuario;
  if (!u) return redirect('/login', 303);
  const volver = `${PANEL_POR_ROL[u.rol]}/perfil`;
  const form = await request.formData();
  const supabase = locals.sb;

  const cambios: Record<string, unknown> = {
    nombre: String(form.get('nombre') ?? '').trim().slice(0, 80),
    telefono: String(form.get('telefono') ?? '').slice(0, 20),
    preferencias: Object.fromEntries([...form.keys()].filter((k) => k.startsWith('pref_')).map((k) => [k.slice(5), true])),
  };
  if (form.has('zona')) cambios.zona = String(form.get('zona'));

  // Foto de perfil → bucket "fotos-perfil", carpeta del usuario.
  const foto = form.get('foto');
  if (foto instanceof File && foto.size > 0) {
    if (!['image/jpeg', 'image/png'].includes(foto.type) || foto.size > 5 * 1024 * 1024) {
      return redirect(conAviso(volver, '', { message: 'La foto debe ser JPG o PNG de hasta 5 MB' }), 303);
    }
    const ruta = `${u.id}/foto-${Date.now()}.${foto.type === 'image/png' ? 'png' : 'jpg'}`;
    const { error } = await supabase.storage.from('fotos-perfil').upload(ruta, foto, { contentType: foto.type, upsert: true });
    if (error) return redirect(conAviso(volver, '', error), 303);
    cambios.foto = ruta;
  }

  let { error } = await supabase.from('perfiles').update(cambios).eq('id', u.id);
  // Datos de oficio (solo profesionistas).
  if (!error && u.rol === 'profesionista') {
    ({ error } = await supabase.from('profesionistas').update({
      oficio: String(form.get('oficio')),
      experiencia: Math.max(0, Number(form.get('experiencia') || 0)),
      descripcion: String(form.get('descripcion') ?? '').slice(0, 600),
      lema: String(form.get('lema') ?? '').slice(0, 60) || null,
    }).eq('id', u.id));
  }
  return redirect(conAviso(volver, 'guardado', error), 303);
};
