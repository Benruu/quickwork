/** Solo se permite redirigir a rutas internas (evita redirecciones a otros sitios). */
export const rutaSegura = (v: FormDataEntryValue | string | null | undefined) => {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') ? s : '';
};

/**
 * Arma la URL de regreso después de una acción, con su aviso.
 * Si hubo error, agrega el motivo que dio la base de datos (?msg=) para mostrarlo al usuario.
 */
export const conAviso = (ruta: string, aviso: string, error?: { message?: string } | null) => {
  const url = new URL(ruta, 'http://x');
  url.searchParams.set('aviso', error ? 'error' : aviso);
  if (error?.message) url.searchParams.set('msg', error.message);
  return url.pathname + url.search;
};
