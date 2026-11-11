// DATOS DE EJEMPLO: reproducen la maqueta de Figma.
// Se usan mientras no se conecte Supabase. No representan personas reales.
// Ojo: para seguir la maqueta, el folio QW-2048 aparece en distintas fases según la pantalla
// (cotización por aceptar, servicio en curso, historial). Con datos reales cada pantalla
// muestra las solicitudes que estén en la fase que le toca.

import type { CambioEstado, Perfil, Profesionista, Resena, Solicitud } from '../lib/tipos';

/** "Hoy" en la maqueta: miércoles 7 de octubre de 2026. */
export const HOY = '2026-10-07T09:00';

export const OFICIOS = ['Plomería', 'Electricidad', 'Pintura', 'Carpintería', 'Albañilería'];

export const ZONAS = ['Del Valle, CDMX', 'Narvarte, CDMX', 'Portales, CDMX', 'Coyoacán, CDMX', 'Benito Juárez, CDMX'];

export const CLIENTES: Perfil[] = [
  { id: 'c1', rol: 'cliente', nombre: 'Mariana López', correo: 'mariana.lopez@correo.mx', telefono: '55 6318 2047', zona: 'Del Valle, CDMX', estado: 'activa', alta: '2026-08-02' },
  { id: 'c2', rol: 'cliente', nombre: 'Jorge Castillo', correo: 'jorge.castillo@correo.mx', telefono: '55 4410 2290', zona: 'Narvarte, CDMX', estado: 'activa', alta: '2026-09-20' },
  { id: 'c3', rol: 'cliente', nombre: 'Ana Flores', correo: 'ana.flores@correo.mx', zona: 'Portales, CDMX', estado: 'activa', alta: '2026-09-11' },
  { id: 'c4', rol: 'cliente', nombre: 'Sofía Navarro', correo: 'sofia.navarro@correo.mx', zona: 'Coyoacán, CDMX', estado: 'activa', alta: '2026-09-28' },
  { id: 'c5', rol: 'cliente', nombre: 'Luis Herrera', correo: 'luis.herrera@correo.mx', zona: 'Del Valle, CDMX', estado: 'activa', alta: '2026-08-19' },
  { id: 'c6', rol: 'cliente', nombre: 'Carlos Mendoza', correo: 'carlos.mendoza@correo.mx', zona: 'Narvarte, CDMX', estado: 'activa', alta: '2026-10-01' },
  { id: 'c7', rol: 'cliente', nombre: 'Lucía Hernández', correo: 'lucia.hernandez@correo.mx', zona: 'Portales, CDMX', estado: 'activa', alta: '2026-10-03' },
  { id: 'c8', rol: 'cliente', nombre: 'Daniel Vega', correo: 'daniel.vega@correo.mx', zona: 'Coyoacán, CDMX', estado: 'suspendida', alta: '2026-09-05' },
];

const pro = (p: Omit<Profesionista, 'rol'>): Profesionista => ({ rol: 'profesionista', ...p });

export const PROFESIONISTAS: Profesionista[] = [
  pro({ id: 'p1', nombre: 'Alejandro Ramírez', correo: 'alejandro.ramirez@correo.mx', telefono: '55 4821 9034', zona: 'Benito Juárez, CDMX', estado: 'aprobada', alta: '2026-01-15', oficio: 'Plomería', titulo: 'Plomero', especialidad: 'Especialista en plomería', experiencia: 8, descripcion: 'Especialista en plomería residencial con más de 8 años de experiencia.', calificacion: 4.9, servicios: 48, resenas: 42, confianza: 96, respondeEn: '20 min', foto: '/img/pro-alejandro.jpg', lema: 'Fugas y grifería' }),
  pro({ id: 'p2', nombre: 'Miguel Hernández', correo: 'miguel.hernandez@correo.mx', zona: 'Narvarte, CDMX', estado: 'aprobada', alta: '2026-02-03', oficio: 'Plomería', titulo: 'Plomero', especialidad: 'Especialista en plomería', experiencia: 11, descripcion: 'Plomería general, drenajes y calentadores.', calificacion: 4.8, servicios: 62, resenas: 55, confianza: 94, respondeEn: '30 min', foto: '/img/pro-miguel.jpg', lema: 'Plomería general' }),
  pro({ id: 'p3', nombre: 'Patricia Torres', correo: 'patricia.torres@correo.mx', zona: 'Portales, CDMX', estado: 'aprobada', alta: '2026-03-21', oficio: 'Plomería', titulo: 'Plomera', especialidad: 'Especialista en plomería', experiencia: 6, descripcion: 'Instalaciones hidráulicas y fugas.', calificacion: 4.9, servicios: 35, resenas: 31, confianza: 95, respondeEn: '15 min', foto: '/img/pro-patricia.jpg', lema: 'Instalaciones y fugas' }),
  pro({ id: 'p4', nombre: 'Ricardo Santos', correo: 'ricardo.santos@correo.mx', zona: 'Del Valle, CDMX', estado: 'aprobada', alta: '2026-02-28', oficio: 'Electricidad', titulo: 'Electricista', especialidad: 'Especialista en electricidad', experiencia: 9, descripcion: 'Instalaciones eléctricas residenciales.', calificacion: 4.8, servicios: 40, resenas: 36, confianza: 93, respondeEn: '25 min' }),
  pro({ id: 'p5', nombre: 'José Martínez', correo: 'jose.martinez@correo.mx', zona: 'Coyoacán, CDMX', estado: 'aprobada', alta: '2026-04-10', oficio: 'Carpintería', titulo: 'Carpintero', especialidad: 'Especialista en carpintería', experiencia: 12, descripcion: 'Puertas, muebles y ajustes de madera.', calificacion: 4.7, servicios: 29, resenas: 25, confianza: 91, respondeEn: '40 min' }),
  pro({ id: 'p6', nombre: 'Laura Méndez', correo: 'laura.mendez@correo.mx', zona: 'Narvarte, CDMX', estado: 'aprobada', alta: '2026-05-06', oficio: 'Pintura', titulo: 'Pintora', especialidad: 'Especialista en pintura', experiencia: 7, descripcion: 'Pintura de interiores y exteriores.', calificacion: 4.8, servicios: 33, resenas: 30, confianza: 92, respondeEn: '35 min' }),
  pro({ id: 'p7', nombre: 'Héctor Salgado', correo: 'hector.salgado@correo.mx', telefono: '55 2345 6789', zona: 'Coyoacán, CDMX', estado: 'pendiente', alta: '2026-10-07', oficio: 'Albañilería', titulo: 'Albañil', especialidad: 'Especialista en albañilería', experiencia: 8, descripcion: 'Resanes, aplanados, colocación de piso y pequeñas remodelaciones de baño y cocina.', calificacion: 0, servicios: 0, resenas: 0, confianza: 0 }),
  pro({ id: 'p8', nombre: 'Rosa Delgado', correo: 'rosa.delgado@correo.mx', zona: 'Portales, CDMX', estado: 'pendiente', alta: '2026-10-06', oficio: 'Electricidad', titulo: 'Electricista', especialidad: 'Especialista en electricidad', experiencia: 5, descripcion: 'Contactos, apagadores y centros de carga.', calificacion: 0, servicios: 0, resenas: 0, confianza: 0 }),
  pro({ id: 'p9', nombre: 'Iván Morales', correo: 'ivan.morales@correo.mx', zona: 'Narvarte, CDMX', estado: 'pendiente', alta: '2026-10-05', oficio: 'Pintura', titulo: 'Pintor', especialidad: 'Especialista en pintura', experiencia: 4, descripcion: 'Pintura de interiores.', calificacion: 0, servicios: 0, resenas: 0, confianza: 0 }),
  pro({ id: 'p10', nombre: 'Karla Mora', correo: 'karla.mora@correo.mx', zona: 'Coyoacán, CDMX', estado: 'rechazada', alta: '2026-09-30', oficio: 'Pintura', titulo: 'Pintora', especialidad: 'Especialista en pintura', experiencia: 2, descripcion: '', calificacion: 0, servicios: 0, resenas: 0, confianza: 0 }),
];

export const ADMINS: Perfil[] = [
  { id: 'a1', rol: 'admin', nombre: 'Andrea Ortiz', correo: 'andrea.ortiz@quickwork.demo', zona: 'CDMX', estado: 'activa', alta: '2026-01-01' },
];

const COTIZACION_LAVABO = {
  conceptos: [
    { concepto: 'Diagnóstico de fuga', cantidad: 1, precio: 350 },
    { concepto: 'Mano de obra y reparación', cantidad: 1, precio: 450 },
    { concepto: 'Sifón, sellador y conexiones', cantidad: 1, precio: 400 },
  ],
  notas: 'Incluye reemplazo del sifón y prueba de hermeticidad. Cualquier trabajo adicional se cotizará por separado.',
  enviada: '2026-10-06T18:40',
  validaDias: 7,
};

export const SOLICITUDES: Solicitud[] = [
  { folio: 'QW-2060', titulo: 'Instalación de contacto', oficio: 'Electricidad', descripcion: 'Necesito un contacto nuevo en la cocina para el refrigerador.', clienteId: 'c2', profesionistaId: 'p4', direccion: 'Calle Uxmal 815, Narvarte, CDMX', fecha: '2026-10-09T10:00', estado: 'en_espera', creada: '2026-10-07T08:35' },
  { folio: 'QW-2059', titulo: 'Fuga en tinaco', oficio: 'Plomería', descripcion: 'El tinaco tira agua por el flotador.', clienteId: 'c3', profesionistaId: 'p1', direccion: 'Eje 7 Sur 320, Portales, CDMX', fecha: '2026-10-08T16:00', estado: 'en_espera', creada: '2026-10-07T07:50' },
  { folio: 'QW-2058', titulo: 'Resane de muro', oficio: 'Albañilería', descripcion: 'Grietas en la pared de la sala.', clienteId: 'c4', profesionistaId: 'p5', direccion: 'Av. Universidad 2010, Coyoacán, CDMX', fecha: '2026-10-10T09:00', estado: 'en_espera', creada: '2026-10-07T06:10' },
  { folio: 'QW-2057', titulo: 'Pintura de recámara', oficio: 'Pintura', descripcion: 'Pintar una recámara de 3 × 4 m, color blanco.', clienteId: 'c1', profesionistaId: 'p6', direccion: 'Av. Universidad 1420, Del Valle, CDMX', fecha: '2026-10-10T09:00', estado: 'en_espera', creada: '2026-10-06T19:40' },
  { folio: 'QW-2056', titulo: 'Revisión de contactos eléctricos', oficio: 'Electricidad', descripcion: 'Dos contactos de la sala no funcionan.', clienteId: 'c1', profesionistaId: 'p4', direccion: 'Av. Universidad 1420, Del Valle, CDMX', fecha: '2026-10-08T10:00', estado: 'por_confirmar', creada: '2026-10-05T12:00', cotizacion: { conceptos: [{ concepto: 'Revisión de instalación', cantidad: 1, precio: 300 }, { concepto: 'Cambio de contactos', cantidad: 2, precio: 180 }], enviada: '2026-10-06T10:15', validaDias: 7 } },
  { folio: 'QW-2050', titulo: 'Mantenimiento de cisterna', oficio: 'Plomería', descripcion: 'Solicito limpieza y revisión de la válvula de llenado de una cisterna residencial.', clienteId: 'c7', profesionistaId: 'p1', direccion: 'Eje 7 Sur 320, Portales, CDMX', fecha: '2026-10-09T09:00', estado: 'por_cotizar', creada: '2026-10-06T09:00' },
  { folio: 'QW-2049', titulo: 'Instalación de mezcladora', oficio: 'Plomería', descripcion: 'Quiero instalar una mezcladora nueva en la cocina. Ya cuento con la pieza.', clienteId: 'c6', profesionistaId: 'p1', direccion: 'Calle Uxmal 815, Narvarte, CDMX', fecha: '2026-10-08T10:00', estado: 'por_cotizar', creada: '2026-10-06T08:20' },
  { folio: 'QW-2048', titulo: 'Reparación de fuga en lavabo', oficio: 'Plomería', descripcion: 'Hay una fuga debajo del lavabo del baño. Necesito revisar el sifón y las conexiones.', clienteId: 'c1', profesionistaId: 'p1', direccion: 'Av. Universidad 1420, Del Valle, CDMX', fecha: '2026-10-07T16:00', estado: 'por_confirmar', creada: '2026-10-05T21:02', cotizacion: COTIZACION_LAVABO },
  { folio: 'QW-2045', titulo: 'Fuga en tinaco', oficio: 'Plomería', descripcion: 'Solicitud duplicada.', clienteId: 'c2', profesionistaId: 'p1', direccion: 'Calle Uxmal 815, Narvarte, CDMX', fecha: '2026-10-08T16:00', estado: 'denegada', creada: '2026-10-05T10:00', motivo: 'Solicitud duplicada' },
  { folio: 'QW-2041', titulo: 'Revisión de cableado', oficio: 'Electricidad', descripcion: 'Se bota la pastilla al prender el horno.', clienteId: 'c5', profesionistaId: 'p4', direccion: 'Av. Coyoacán 1100, Del Valle, CDMX', fecha: '2026-10-08T09:00', estado: 'confirmado', creada: '2026-10-03T11:00', cotizacion: { conceptos: [{ concepto: 'Diagnóstico eléctrico', cantidad: 1, precio: 400 }], enviada: '2026-10-04T09:00', validaDias: 7 } },
  { folio: 'QW-2039', titulo: 'Destape de drenaje', oficio: 'Plomería', descripcion: 'El drenaje del patio está tapado.', clienteId: 'c3', profesionistaId: 'p2', direccion: 'Eje 7 Sur 320, Portales, CDMX', fecha: '2026-10-07T09:00', estado: 'en_curso', creada: '2026-10-02T15:00', llegada: '2026-10-07T08:55', avance: 40 },
  { folio: 'QW-2030', titulo: 'Cambio de chapa', oficio: 'Carpintería', descripcion: 'La chapa de la puerta principal se atora.', clienteId: 'c8', profesionistaId: 'p5', direccion: 'Av. Universidad 2010, Coyoacán, CDMX', fecha: '2026-09-30T12:00', estado: 'cancelada', creada: '2026-09-27T10:00', motivo: 'El cliente lo resolvió por su cuenta' },
  { folio: 'QW-1982', titulo: 'Instalación de luminaria', oficio: 'Electricidad', descripcion: 'Instalar lámpara de techo en la sala.', clienteId: 'c1', profesionistaId: 'p4', direccion: 'Av. Universidad 1420, Del Valle, CDMX', fecha: '2026-09-22T11:00', estado: 'completado', creada: '2026-09-18T10:00' },
  { folio: 'QW-1920', titulo: 'Ajuste de puerta de madera', oficio: 'Carpintería', descripcion: 'La puerta de la recámara roza con el piso.', clienteId: 'c1', profesionistaId: 'p5', direccion: 'Av. Universidad 1420, Del Valle, CDMX', fecha: '2026-09-12T10:00', estado: 'completado', creada: '2026-09-09T10:00' },
];

/** Versión "en curso" del servicio QW-2048 para las pantallas de seguimiento (maqueta). */
export const SERVICIO_EN_CURSO: Solicitud = {
  ...SOLICITUDES.find((s) => s.folio === 'QW-2048')!,
  estado: 'en_curso',
  llegada: '2026-10-07T15:58',
  avance: 60,
};

/** Versión "confirmada" (pagada, sin llegada aún) de QW-2048 para Notificar llegada (maqueta). */
export const SERVICIO_CONFIRMADO: Solicitud = { ...SOLICITUDES.find((s) => s.folio === 'QW-2048')!, estado: 'confirmado' };

/** Avances que el profesionista comparte durante el servicio. */
export const AVANCES_QW2048 = [
  { fecha: '2026-10-07T16:25', texto: 'Retiré el sifón dañado. Estoy instalando las conexiones nuevas y después realizaré la prueba de hermeticidad.', avance: 60, finEstimado: '17:00' },
];

/** Evidencia del trabajo (fotos en Supabase Storage). */
export const EVIDENCIA_QW2048 = {
  antes: { texto: 'Antes · Fuga en el sifón', fecha: '2026-10-07T16:05', src: '/img/lavabo-antes.jpg' },
  despues: { texto: 'Después · Conexiones selladas', fecha: '2026-10-07T17:00', src: '/img/lavabo-despues.jpg' },
  descripcion: 'Se reemplazó el sifón del lavabo y se sellaron las conexiones. Se realizó una prueba de hermeticidad y se verificó que la fuga quedó resuelta.',
};

/** Versión "completada" de QW-2048 para Historial y calificación (maqueta). */
export const SERVICIO_COMPLETADO: Solicitud = { ...SERVICIO_EN_CURSO, estado: 'completado', avance: 100 };

/** Historial de cambios de fase de QW-2048 (lo que vería el admin). */
export const HISTORIAL_QW2048: CambioEstado[] = [
  { estado: 'por_confirmar', fecha: '2026-10-06T18:40', texto: 'Alejandro Ramírez envió la cotización.' },
  { estado: 'por_cotizar', fecha: '2026-10-06T09:15', texto: 'Andrea Ortiz (administradora) aceptó la solicitud.' },
  { estado: 'en_espera', fecha: '2026-10-05T21:02', texto: 'Mariana López creó la solicitud.' },
];

export const RESENAS_ALEJANDRO: Resena[] = [
  { autor: 'Daniela Ruiz', fecha: '2026-10-05', estrellas: 5, comentario: 'Llegó a tiempo, explicó el problema y dejó todo funcionando. Muy profesional y cuidadoso.', servicio: 'Reparación de tubería' },
  { autor: 'Roberto García', fecha: '2026-10-02', estrellas: 5, comentario: 'La cotización fue clara desde el principio. Excelente instalación y buen trato.', servicio: 'Instalación de calentador' },
  { autor: 'Sofía Vargas', fecha: '2026-09-29', estrellas: 5, comentario: 'Un trabajo limpio y bien hecho. Compartió fotos del resultado y resolvió todas mis dudas.', servicio: 'Cambio de mezcladora' },
];

/** Calificaciones ya publicadas por Mariana (Historial). */
export const CALIFICACIONES_MARIANA: Record<string, number> = { 'QW-1982': 5, 'QW-1920': 4 };
