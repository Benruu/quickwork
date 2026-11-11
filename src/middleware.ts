// Protege los paneles: cada rol solo entra a su sección.
// /cliente/*  → rol cliente
// /profesionista/* → rol profesionista (y su cuenta aprobada)
// /admin/*    → rol admin
import { defineMiddleware } from 'astro:middleware';
import { leerUsuario } from './lib/auth';
import { PANEL_POR_ROL } from './lib/config';
import type { Rol } from './lib/tipos';

const SECCIONES: { prefijo: string; rol: Rol }[] = [
  { prefijo: '/cliente', rol: 'cliente' },
  { prefijo: '/profesionista', rol: 'profesionista' },
  { prefijo: '/admin', rol: 'admin' },
];

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, request, cookies, redirect, locals } = context;

  // Las páginas prerenderizadas y los archivos estáticos no tienen sesión.
  if (context.isPrerendered) {
    locals.usuario = null;
    return next();
  }

  locals.usuario = await leerUsuario(request, cookies);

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
