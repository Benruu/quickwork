// 1) Crea el cliente de Supabase de cada petición y lee la sesión.
// 2) Protege los paneles: cada rol solo entra a su sección.
//    /cliente/* → cliente · /profesionista/* → profesionista aprobado · /admin/* → admin
import { defineMiddleware } from 'astro:middleware';
import { leerUsuario } from './lib/auth';
import { PANEL_POR_ROL, usaSupabase } from './lib/config';
import { supabaseServidor } from './lib/supabase';
import type { Rol } from './lib/tipos';

const SECCIONES: { prefijo: string; rol: Rol }[] = [
  { prefijo: '/cliente', rol: 'cliente' },
  { prefijo: '/profesionista', rol: 'profesionista' },
  { prefijo: '/admin', rol: 'admin' },
];

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, request, cookies, redirect, locals } = context;
  locals.usuario = null;

  // Las páginas prerenderizadas y los archivos estáticos no tienen sesión.
  if (context.isPrerendered) return next();

  // Sin llaves de Supabase el sistema no puede funcionar: se muestra cómo configurarlo.
  if (!usaSupabase) {
    return url.pathname === '/configuracion' ? next() : redirect('/configuracion');
  }

  locals.sb = supabaseServidor(request, cookies);
  locals.usuario = await leerUsuario(locals.sb);

  const seccion = SECCIONES.find((s) => url.pathname === s.prefijo || url.pathname.startsWith(s.prefijo + '/'));
  if (!seccion) return next();

  if (!locals.usuario) {
    return redirect(`/login?siguiente=${encodeURIComponent(url.pathname + url.search)}`);
  }
  if (locals.usuario.rol !== seccion.rol) {
    return redirect(PANEL_POR_ROL[locals.usuario.rol]);
  }
  return next();
});
