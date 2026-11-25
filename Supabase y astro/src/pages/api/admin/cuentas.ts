// POST /api/admin/cuentas — el admin crea, edita o borra cuentas.
// Crear, borrar y cambiar contraseña usan funciones SQL que revisan que quien llama sea admin (es_admin()).
import type { APIRoute } from 'astro';
import { conAviso } from '../../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'admin') return redirect('/login', 303);
  const form = await request.formData();
  const accion = String(form.get('accion'));
  const id = String(form.get('id') ?? '');
  const contrasena = String(form.get('contrasena') ?? '');
  const sb = locals.sb;
  const formulario = accion === 'crear' ? '/admin/cuentas/nueva' : `/admin/cuentas/${id}`;

  if (contrasena && contrasena !== form.get('confirmar')) return redirect(conAviso(formulario, '', { message: 'Las contraseñas no coinciden' }), 303);

  if (accion === 'borrar') {
    const { error } = await sb.rpc('admin_borrar_cuenta', { p_id: id });
    return redirect(conAviso('/admin/cuentas', 'borrada', error), 303);
  }

  const nombre = `${form.get('nombres') ?? ''} ${form.get('apellidos') ?? ''}`.trim();
  const rol = String(form.get('rol'));
  const estado = String(form.get('estado') ?? 'activa');
  const telefono = String(form.get('telefono') ?? '');
  const zona = String(form.get('zona') ?? '');
  const oficio = String(form.get('oficio') ?? '') || null;
  const experiencia = Number(form.get('experiencia') || 0);
  const descripcion = String(form.get('descripcion') ?? '');

  if (accion === 'crear') {
    const { error } = await sb.rpc('admin_crear_cuenta', {
      p_email: String(form.get('correo') ?? ''), p_password: contrasena, p_nombre: nombre, p_telefono: telefono, p_zona: zona,
      p_rol: rol, p_estado: estado, p_oficio: oficio, p_experiencia: experiencia, p_descripcion: descripcion,
    });
    return redirect(conAviso(error ? formulario : '/admin/cuentas', 'creada', error), 303);
  }

  // Editar: la política RLS "admin_actualiza_perfiles" permite este update solo a administradores.
  let { error } = await sb.from('perfiles').update({ rol, nombre, telefono, zona, estado }).eq('id', id);
  if (!error && rol === 'profesionista') {
    ({ error } = await sb.from('profesionistas').upsert({ id, oficio: oficio ?? 'Plomería', experiencia, descripcion }));
  }
  if (!error && contrasena) ({ error } = await sb.rpc('admin_cambiar_contrasena', { p_id: id, p_password: contrasena }));
  return redirect(conAviso(error ? formulario : '/admin/cuentas', 'guardado', error), 303);
};
