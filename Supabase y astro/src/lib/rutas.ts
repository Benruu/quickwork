/** Solo se permite redirigir a rutas internas (evita redirecciones a otros sitios). */
export const rutaSegura = (v: FormDataEntryValue | string | null | undefined) => {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') ? s : '';
};
