// POST /api/auth/registro-profesionista — alta de profesionista + documentos.
// La INE y los certificados se guardan en Supabase Storage (bucket PRIVADO "documentos")
// y su registro en la tabla "documentos". Solo los admins pueden leerlos (ver schema.sql).
import type { APIRoute } from 'astro';
import { SITE_URL, usaSupabase } from '../../../lib/config';
import { supabaseAdmin, supabaseServidor } from '../../../lib/supabase';

const TIPOS_OK = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX = 10 * 1024 * 1024;
const validos = (lista: FormDataEntryValue[]) =>
  lista.filter((f): f is File => f instanceof File && f.size > 0 && f.size <= MAX && TIPOS_OK.includes(f.type));

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const ine = validos(form.getAll('ine'));
  const certificados = validos(form.getAll('certificados'));
  const nombre = String(form.get('nombre') ?? '').slice(0, 80);

  if (!usaSupabase) return redirect(`/registro/enviado?nombre=${encodeURIComponent(nombre.split(' ')[0])}`, 303);
  if (ine.length !== 1 || certificados.length === 0) return redirect('/registro/profesionista?error=documentos', 303);

  const supabase = supabaseServidor(request, cookies);
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get('correo')).trim(),
    password: String(form.get('contrasena')),
    options: {
      emailRedirectTo: `${SITE_URL}/login`,
      data: { rol: 'profesionista', nombre, telefono: String(form.get('telefono')), oficio: String(form.get('oficio')), zona: String(form.get('zona')) },
    },
  });
  if (error || !data.user) return redirect(`/registro/profesionista?error=${error?.code === 'user_already_exists' ? 'existe' : '1'}`, 303);

  // Los documentos se suben con la llave de servicio porque el usuario quizá aún no confirmó su correo.
  const admin = supabaseAdmin();
  const subir = async (archivo: File, tipo: 'ine' | 'certificado') => {
    const ruta = `${data.user!.id}/${tipo}-${crypto.randomUUID()}-${archivo.name.replace(/[^\w.-]/g, '_')}`;
    const { error: e } = await admin.storage.from('documentos').upload(ruta, archivo, { contentType: archivo.type });
    if (!e) await admin.from('documentos').insert({ perfil_id: data.user!.id, tipo, ruta, nombre: archivo.name, mime: archivo.type, tamano: archivo.size });
  };
  await subir(ine[0], 'ine');
  for (const c of certificados) await subir(c, 'certificado');

  return redirect('/registro/enviado', 303);
};
