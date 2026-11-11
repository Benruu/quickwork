import type { EstadoCuenta, EstadoSolicitud } from './tipos';

// Una sola lista de estados para la base de datos y los tres paneles.
// "tono" decide el color de la etiqueta (ver .chip-* en global.css).
export const ESTADOS: Record<EstadoSolicitud, { etiqueta: string; tono: string; quien: string; descripcion: string }> = {
  en_espera: { etiqueta: 'En espera', tono: 'ambar', quien: 'Cliente', descripcion: 'Envió la solicitud. El administrador la acepta o la deniega.' },
  por_cotizar: { etiqueta: 'Por cotizar', tono: 'azul', quien: 'Administrador', descripcion: 'Aceptada. El profesionista la ve y prepara su cotización.' },
  por_confirmar: { etiqueta: 'Por confirmar', tono: 'morado', quien: 'Profesionista', descripcion: 'Envió la cotización. El cliente la acepta y paga, o la rechaza.' },
  confirmado: { etiqueta: 'Confirmado', tono: 'teal', quien: 'Cliente (al pagar)', descripcion: 'Pagó la cotización. La visita queda agendada.' },
  en_curso: { etiqueta: 'En curso', tono: 'marino', quien: 'Profesionista', descripcion: 'Marcó su llegada al domicilio.' },
  completado: { etiqueta: 'Completado', tono: 'verde', quien: 'Profesionista', descripcion: 'Subió la evidencia. El cliente ya puede calificar.' },
  denegada: { etiqueta: 'Denegada', tono: 'rojo', quien: 'Admin o profesionista', descripcion: 'El administrador la deniega en «En espera» o el profesionista la rechaza en «Por cotizar». Siempre con motivo.' },
  cancelada: { etiqueta: 'Cancelada', tono: 'gris', quien: 'Cliente o admin', descripcion: 'El cliente la cancela o rechaza la cotización antes de pagar. Después del pago solo el administrador puede cancelarla (y reembolsar).' },
};

export const CAMINO_NORMAL: EstadoSolicitud[] = ['en_espera', 'por_cotizar', 'por_confirmar', 'confirmado', 'en_curso', 'completado'];

export const ESTADOS_CUENTA: Record<EstadoCuenta, { etiqueta: string; tono: string }> = {
  activa: { etiqueta: 'Activa', tono: 'verde' },
  aprobada: { etiqueta: 'Aprobada', tono: 'verde' },
  pendiente: { etiqueta: 'Pendiente de revisión', tono: 'ambar' },
  rechazada: { etiqueta: 'Rechazada', tono: 'rojo' },
  suspendida: { etiqueta: 'Suspendida', tono: 'gris' },
};
