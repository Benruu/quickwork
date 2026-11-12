// Formatos en español de México.

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });

/** 1392 → "$1,392.00" */
export const dinero = (n: number) => moneda.format(n);

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// Las fechas del ejemplo se guardan como "2026-10-07T16:00" (hora local de CDMX).
const partes = (iso: string) => {
  const [f, h = '00:00'] = iso.split('T');
  const [a, m, d] = f.split('-').map(Number);
  return { a, m, d, h: h.slice(0, 5) };
};

/** "7 oct 2026" */
export const fecha = (iso: string) => {
  const { a, m, d } = partes(iso);
  return `${d} ${MESES[m - 1]} ${a}`;
};

/** "7 oct" */
export const fechaCorta = (iso: string) => {
  const { m, d } = partes(iso);
  return `${d} ${MESES[m - 1]}`;
};

/** "16:00" */
export const hora = (iso: string) => partes(iso).h;

/** "7 oct 2026 · 16:00 h" */
export const fechaHora = (iso: string) => `${fecha(iso)} · ${hora(iso)} h`;

/** "Miércoles 7 oct 2026" */
export const fechaConDia = (iso: string) => {
  const { a, m, d } = partes(iso);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return `${DIAS[dia]} ${d} ${MESES[m - 1]} ${a}`;
};

/** "agosto de 2026" */
export const mesAnio = (iso: string) => {
  const { a, m } = partes(iso);
  return `${MESES_LARGOS[m - 1]} de ${a}`;
};

export const iniciales = (nombre: string) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const IVA = 0.16;

/** Totales de una cotización: subtotal, IVA 16 % y total. */
export const totales = (conceptos: { cantidad: number; precio: number }[]) => {
  const subtotal = conceptos.reduce((s, c) => s + c.cantidad * c.precio, 0);
  const iva = Math.round(subtotal * IVA * 100) / 100;
  return { subtotal, iva, total: subtotal + iva };
};
