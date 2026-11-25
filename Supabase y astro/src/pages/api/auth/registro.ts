// POST /api/auth/registro — alta de cliente.
// La función SQL registrar_usuario() crea la cuenta en Supabase Auth y el trigger handle_new_user()
// crea su perfil con rol "cliente". Después se inicia sesión automáticamente.
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const form = await request.formData();
  const correo = String(form.get('correo') ?? '').trim().toLowerCase();
  const contrasena = String(form.get('contrasena') ?? '');
  if (contrasena.length < 8 || contrasena !== form.get('confirmar')) return redirect('/registro?error=contrasena', 303);
  if (!form.get('terminos')) return redirect('/registro?error=terminos', 303);

  const supabase = locals.sb;
  const { error } = await supabase.rpc('registrar_usuario', {
    p_email: correo,
    p_password: contrasena,
    p_nombre: String(form.get('nombre') ?? '').slice(0, 80),
    p_telefono: String(form.get('telefono') ?? '').slice(0, 20),
    p_rol: 'cliente',
    p_zona: String(form.get('zona') ?? '') || null,
  });
  if (error) {
    const codigo = error.message.includes('ya está registrado') ? 'existe' : '1';
    return redirect(`/registro?error=${codigo}&msg=${encodeURIComponent(error.message)}`, 303);
  }

  await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  return redirect('/cliente?aviso=bienvenida', 303);
};
