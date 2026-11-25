// POST /api/auth/registro-profesionista — alta de profesionista + documentos.
// 1) registrar_usuario() crea la cuenta con estado "pendiente".
// 2) Con su sesión, se suben la INE y los certificados a Storage (bucket PRIVADO "documentos")
//    y se registran en la tabla "documentos". Solo el dueño y los admins pueden leerlos (ver schema.sql).
// 3) Se cierra la sesión: no puede entrar a su panel hasta que un admin lo apruebe.
import type { APIRoute } from 'astro';

const TIPOS_OK = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX = 10 * 1024 * 1024;
const validos = (lista: FormDataEntryValue[]) =>
  lista.filter((f): f is File => f instanceof File && f.size > 0 && f.size <= MAX && TIPOS_OK.includes(f.type));

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const form = await request.formData();
  const ine = validos(form.getAll('ine'));
  const certificados = validos(form.getAll('certificados'));
  const correo = String(form.get('correo') ?? '').trim().toLowerCase();
  const contrasena = String(form.get('contrasena') ?? '');
  const nombre = String(form.get('nombre') ?? '').slice(0, 80);

  if (contrasena.length < 8 || contrasena !== form.get('confirmar')) return redirect('/registro/profesionista?error=contrasena', 303);
  if (ine.length !== 1 || certificados.length === 0) return redirect('/registro/profesionista?error=documentos', 303);

  const supabase = locals.sb;
  const { data: id, error } = await supabase.rpc('registrar_usuario', {
    p_email: correo,
    p_password: contrasena,
    p_nombre: nombre,
    p_telefono: String(form.get('telefono') ?? '').slice(0, 20),
    p_rol: 'profesionista',
    p_oficio: String(form.get('oficio') ?? ''),
    p_zona: String(form.get('zona') ?? ''),
    p_experiencia: Number(form.get('experiencia') || 0),
    p_descripcion: String(form.get('descripcion') ?? '').slice(0, 600),
  });
  if (error || !id) {
    const codigo = error?.message.includes('ya está registrado') ? 'existe' : '1';
    return redirect(`/registro/profesionista?error=${codigo}&msg=${encodeURIComponent(error?.message ?? '')}`, 303);
  }

  // Sesión temporal solo para subir sus documentos.
  await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  const subir = async (archivo: File, tipo: 'ine' | 'certificado') => {
    const ruta = `${id}/${tipo}-${crypto.randomUUID()}-${archivo.name.replace(/[^\w.-]/g, '_')}`;
    const { error: e } = await supabase.storage.from('documentos').upload(ruta, archivo, { contentType: archivo.type });
    if (!e) await supabase.from('documentos').insert({ perfil_id: id, tipo, ruta, nombre: archivo.name, mime: archivo.type, tamano: archivo.size });
  };
  await subir(ine[0], 'ine');
  for (const c of certificados) await subir(c, 'certificado');
  await supabase.auth.signOut();

  return redirect(`/registro/enviado?estado=pendiente&nombre=${encodeURIComponent(nombre.split(' ')[0])}`, 303);
};
