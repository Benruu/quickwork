// Capa de datos. HOY devuelve los datos de ejemplo de src/data/ejemplo.ts.
// Para conectar Supabase, reemplacen el cuerpo de cada función por la consulta
// indicada en el comentario "Supabase:". Las páginas no tienen que cambiar.

import {
  ADMINS, AVANCES_QW2048, CALIFICACIONES_MARIANA, EVIDENCIA_QW2048, CLIENTES, HISTORIAL_QW2048, HOY, OFICIOS, PROFESIONISTAS, RESENAS_ALEJANDRO,
  SERVICIO_COMPLETADO, SERVICIO_CONFIRMADO, SERVICIO_EN_CURSO, SOLICITUDES, ZONAS,
} from '../data/ejemplo';
import { totales } from './formato';
import type { CambioEstado, EstadoSolicitud, Perfil, Profesionista, Resena, Solicitud } from './tipos';

export { HOY, OFICIOS, ZONAS };

/** Icono según el oficio. */
export const ICONO_OFICIO: Record<string, string> = {
  Plomería: 'wrench', Electricidad: 'zap', Pintura: 'paintbrush', Carpintería: 'hammer', Albañilería: 'hammer',
};

/** Total de la cotización (subtotal + IVA). 0 si aún no hay cotización. */
export const totalDe = (s: Solicitud) => (s.cotizacion ? totales(s.cotizacion.conceptos).total : 0);

/**
 * Servicio confirmado o en curso más próximo del cliente.
 * Supabase: ...from('solicitudes').select(...).eq('cliente_id', id).in('estado', ['confirmado','en_curso']).order('fecha').limit(1)
 */
export function servicioActivoCliente(_id: string): Solicitud | undefined {
  return SERVICIO_EN_CURSO;
}

/** Igual que el anterior, del lado del profesionista. */
export function servicioActivoProfesionista(_id: string): Solicitud | undefined {
  return SERVICIO_EN_CURSO;
}

/** Visita pagada a la que el profesionista aún no llega (Notificar llegada). */
export function visitaPorLlegar(_id: string): Solicitud | undefined {
  return SERVICIO_CONFIRMADO;
}

/** Último servicio completado (para calificar) y los anteriores. */
export function historialCliente(id: string): { actual: Solicitud; otros: (Solicitud & { estrellas?: number })[] } {
  const otros = SOLICITUDES.filter((s) => s.clienteId === id && s.estado === 'completado').map((s) => ({ ...s, estrellas: CALIFICACIONES_MARIANA[s.folio] }));
  return { actual: SERVICIO_COMPLETADO, otros };
}

/** Supabase: from('historial_estados').select('*').eq('solicitud_id', ...).order('fecha', { ascending: false }) */
export function historialEstados(folio: string): CambioEstado[] {
  return folio === 'QW-2048' ? HISTORIAL_QW2048 : [];
}

/** Supabase: from('avances').select('*').eq('solicitud_id', ...).order('fecha', { ascending: false }) */
export function avancesDe(_folio: string) {
  return AVANCES_QW2048;
}

/** Supabase: from('evidencias').select('*').eq('solicitud_id', ...) + storage.createSignedUrl(ruta) */
export function evidenciaDe(_folio: string) {
  return EVIDENCIA_QW2048;
}

/** Supabase: from('calificaciones').select('*, solicitudes!inner(*)').eq('solicitudes.profesionista_id', id) */
export function resenasDe(_profesionistaId: string): Resena[] {
  return RESENAS_ALEJANDRO;
}

/** Todas las cuentas. Supabase: supabase.from('perfiles').select('*').order('alta', { ascending: false }) */
export function cuentas(): Perfil[] {
  return [...CLIENTES, ...PROFESIONISTAS, ...ADMINS];
}

export function perfil(id: string): Perfil | undefined {
  return cuentas().find((p) => p.id === id);
}

/** Supabase: supabase.from('v_profesionistas').select('*').eq('id', id).single() */
export function profesionista(id: string): Profesionista | undefined {
  return PROFESIONISTAS.find((p) => p.id === id);
}

export function nombre(id: string): string {
  return perfil(id)?.nombre ?? 'Cuenta eliminada';
}

/**
 * Búsqueda del cliente: solo profesionistas aprobados.
 * Supabase: supabase.from('v_profesionistas').select('*').eq('estado', 'aprobada')
 *   .eq('oficio', oficio).gte('calificacion', minimo).order('confianza', { ascending: false })
 */
export function buscarProfesionistas(f: { oficio?: string; zona?: string; minimo?: number }): Profesionista[] {
  return PROFESIONISTAS.filter((p) => p.estado === 'aprobada')
    .filter((p) => !f.oficio || p.oficio === f.oficio)
    .filter((p) => !f.minimo || p.calificacion >= f.minimo)
    .sort((a, b) => b.confianza - a.confianza);
}

/** Supabase: supabase.from('solicitudes').select('*, cotizaciones(*, cotizacion_conceptos(*))').order('creada', { ascending: false }) */
export function solicitudes(): Solicitud[] {
  return SOLICITUDES;
}

export function solicitud(folio: string): Solicitud | undefined {
  return SOLICITUDES.find((s) => s.folio === folio);
}

/** Supabase: ...select(...).eq('cliente_id', id) (la política RLS ya filtra por usuario) */
export function solicitudesDeCliente(id: string, estados?: EstadoSolicitud[]): Solicitud[] {
  return SOLICITUDES.filter((s) => s.clienteId === id && (!estados || estados.includes(s.estado)));
}

/** Supabase: ...select(...).eq('profesionista_id', id).in('estado', estados) */
export function solicitudesDeProfesionista(id: string, estados?: EstadoSolicitud[]): Solicitud[] {
  return SOLICITUDES.filter((s) => s.profesionistaId === id && (!estados || estados.includes(s.estado)));
}

/** Cuántas solicitudes hay en cada fase (para pestañas y tarjetas). */
export function conteoPorEstado(lista: Solicitud[]): Record<EstadoSolicitud | 'todas', number> {
  const base = { todas: lista.length, en_espera: 0, por_cotizar: 0, por_confirmar: 0, confirmado: 0, en_curso: 0, completado: 0, denegada: 0, cancelada: 0 };
  for (const s of lista) base[s.estado]++;
  return base;
}

/** Supabase: supabase.from('perfiles').select('*').eq('rol', 'profesionista').eq('estado', 'pendiente') */
export function profesionistasPendientes(): Profesionista[] {
  return PROFESIONISTAS.filter((p) => p.estado === 'pendiente');
}
