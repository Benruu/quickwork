// Sesión del usuario con Supabase Auth.
import type { SupabaseClient } from '@supabase/supabase-js';
import { iniciales } from './formato';
import type { Rol, UsuarioSesion } from './tipos';

const esRol = (v: unknown): v is Rol => v === 'cliente' || v === 'profesionista' || v === 'admin';

/** Lee quién está conectado. Devuelve null si no hay sesión o la cuenta no puede entrar. */
export async function leerUsuario(supabase: SupabaseClient): Promise<UsuarioSesion | null> {
  // getUser() valida el token con Supabase (más seguro que getSession() en el servidor).
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, nombre, zona, estado, foto, profesionistas(oficio)')
    .eq('id', data.user.id)
    .single();
  if (!perfil || !esRol(perfil.rol)) return null;
  // Una cuenta suspendida no puede usar el sitio; un profesionista solo entra ya aprobado.
  if (perfil.estado === 'suspendida') return null;
  if (perfil.rol === 'profesionista' && perfil.estado !== 'aprobada') return null;

  const oficio = (Array.isArray(perfil.profesionistas) ? perfil.profesionistas[0] : perfil.profesionistas)?.oficio;
  const detalle =
    perfil.rol === 'admin' ? 'Administración' : perfil.rol === 'cliente' ? `Cliente · ${perfil.zona ?? ''}` : `${oficio ?? 'Profesionista'} · ${perfil.zona ?? ''}`;

  let foto: string | undefined;
  if (perfil.foto) {
    foto = perfil.foto.startsWith('/')
      ? perfil.foto
      : (await supabase.storage.from('fotos-perfil').createSignedUrl(perfil.foto, 3600)).data?.signedUrl;
  }

  return { id: data.user.id, rol: perfil.rol, nombre: perfil.nombre, iniciales: iniciales(perfil.nombre), detalle, foto };
}
