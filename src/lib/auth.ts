// Sesión del usuario: con Supabase si está configurado; si no, modo demo con una cookie.
import type { AstroCookies } from 'astro';
import { usaSupabase } from './config';
import { iniciales } from './formato';
import { supabaseServidor } from './supabase';
import type { Rol, UsuarioSesion } from './tipos';

export const COOKIE_DEMO = 'qw_demo_rol';

/** Usuarios del modo demo (coinciden con los datos de ejemplo). */
export const USUARIOS_DEMO: Record<Rol, UsuarioSesion> = {
  cliente: { id: 'c1', rol: 'cliente', nombre: 'Mariana López', iniciales: 'ML', detalle: 'Cliente · CDMX', demo: true },
  profesionista: { id: 'p1', rol: 'profesionista', nombre: 'Alejandro Ramírez', iniciales: 'AR', detalle: 'Plomero · CDMX', demo: true },
  admin: { id: 'a1', rol: 'admin', nombre: 'Andrea Ortiz', iniciales: 'AO', detalle: 'Administradora', demo: true },
};

const esRol = (v: unknown): v is Rol => v === 'cliente' || v === 'profesionista' || v === 'admin';

/** Lee quién está conectado. Devuelve null si no hay sesión. */
export async function leerUsuario(request: Request, cookies: AstroCookies): Promise<UsuarioSesion | null> {
  if (!usaSupabase) {
    const rol = cookies.get(COOKIE_DEMO)?.value;
    return esRol(rol) ? USUARIOS_DEMO[rol] : null;
  }

  const supabase = supabaseServidor(request, cookies);
  // getUser() valida el token con Supabase (más seguro que getSession() en el servidor).
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, nombre, zona, estado')
    .eq('id', data.user.id)
    .single();
  if (!perfil || !esRol(perfil.rol)) return null;
  // Una cuenta suspendida no puede usar el sitio.
  if (perfil.estado === 'suspendida') return null;

  const detalle =
    perfil.rol === 'admin' ? 'Administrador' : perfil.rol === 'cliente' ? `Cliente · ${perfil.zona ?? ''}` : `Profesionista · ${perfil.zona ?? ''}`;

  return { id: data.user.id, rol: perfil.rol, nombre: perfil.nombre, iniciales: iniciales(perfil.nombre), detalle, demo: false };
}
