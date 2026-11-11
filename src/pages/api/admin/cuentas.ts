// POST /api/admin/cuentas — el admin crea, edita o borra cuentas.
// Usa la llave de servicio (auth.admin), por eso SIEMPRE se verifica antes que quien llama es admin.
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../../lib/config';
import { supabaseAdmin } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const form = await request.formData();
  const accion = String(form.get('accion'));
  const id = String(form.get('id') ?? '');
  const contrasena = String(form.get('contrasena') ?? '');
  if (contrasena && contrasena !== form.get('confirmar')) return redirect('/admin/cuentas?aviso=error', 303);
  if (accion === 'borrar' && id === locals.usuario.id) return redirect('/admin/cuentas?aviso=error', 303);

  if (!usaSupabase) return redirect(`/admin/cuentas?aviso=${accion === 'borrar' ? 'borrada' : 'guardado'}`, 303);

  const db = supabaseAdmin();
  const nombre = `${form.get('nombres') ?? ''} ${form.get('apellidos') ?? ''}`.trim();
  const datos = {
    rol: String(form.get('rol')),
    nombre,
    telefono: String(form.get('telefono') ?? ''),
    zona: String(form.get('zona') ?? ''),
    estado: String(form.get('estado') ?? 'activa'),
  };
  let error: unknown = null;

  if (accion === 'crear') {
    const r = await db.auth.admin.createUser({
      email: String(form.get('correo')),
      password: contrasena,
      email_confirm: true,
      // app_metadata solo lo puede poner la llave de servicio: así nadie se registra como admin por su cuenta.
      app_metadata: { rol: datos.rol },
      user_metadata: { rol: datos.rol, nombre, telefono: datos.telefono, zona: datos.zona, oficio: String(form.get('oficio') ?? '') },
    });
    error = r.error;
    if (!error && r.data.user) await db.from('perfiles').update({ estado: datos.estado }).eq('id', r.data.user.id);
  } else if (accion === 'editar') {
    error = (await db.from('perfiles').update(datos).eq('id', id)).error;
    if (!error && datos.rol === 'profesionista') {
      await db.from('profesionistas').upsert({ id, oficio: String(form.get('oficio')), experiencia: Number(form.get('experiencia') || 0), descripcion: String(form.get('descripcion') ?? '') });
    }
    if (!error && contrasena) error = (await db.auth.admin.updateUserById(id, { password: contrasena })).error;
  } else if (accion === 'borrar') {
    // Borra el usuario de Auth; las tablas con ON DELETE CASCADE limpian lo demás.
    error = (await db.auth.admin.deleteUser(id)).error;
  }

  return redirect(`/admin/cuentas?aviso=${error ? 'error' : accion === 'borrar' ? 'borrada' : 'guardado'}`, 303);
};
