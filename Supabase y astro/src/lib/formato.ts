// Formatos en español de México.

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });

/** 1392 → "$1,392.00" */
export const dinero = (n: number) => moneda.format(n);

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// Las fechas llegan como "2026-10-07T16:00" (ya en hora local de CDMX, ver local()).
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

// ---- Zona horaria ----
// Supabase guarda fechas en UTC (timestamptz). Las mostramos en hora de la Ciudad de México.
const ZONA = 'America/Mexico_City';
const fmtLocal = new Intl.DateTimeFormat('sv-SE', {
  timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
});

/** "2026-11-24T22:00:00+00:00" → "2026-11-24T16:00" (hora de CDMX). */
export const local = (iso?: string | null): string => (iso ? fmtLocal.format(new Date(iso)).replace(' ', 'T') : '');

/** Fecha y hora actuales en CDMX, en el mismo formato. */
export const ahora = () => local(new Date().toISOString());

/** Formulario (fecha "2026-11-25", hora "16:00") → timestamptz con la zona de CDMX (UTC−6, sin horario de verano). */
export const aTimestamp = (fecha: string, hora: string) => `${fecha}T${hora}:00-06:00`;

/** true si la fecha (formato local) es de hoy. */
export const esHoy = (iso: string) => iso.slice(0, 10) === ahora().slice(0, 10);
