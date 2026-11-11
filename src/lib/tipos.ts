// Tipos que reflejan las tablas de supabase/schema.sql.
// Si cambian la base de datos, actualicen aquí primero.

export type Rol = 'cliente' | 'profesionista' | 'admin';

export type EstadoCuenta = 'activa' | 'pendiente' | 'aprobada' | 'rechazada' | 'suspendida';

export type EstadoSolicitud =
  | 'en_espera'
  | 'por_cotizar'
  | 'por_confirmar'
  | 'confirmado'
  | 'en_curso'
  | 'completado'
  | 'denegada'
  | 'cancelada';

export interface ItemMenu {
  clave: string;
  texto: string;
  href: string;
  icono: string;
  contador?: number;
}

export interface UsuarioSesion {
  id: string;
  rol: Rol;
  nombre: string;
  iniciales: string;
  detalle: string; // ej. "Cliente · CDMX" o "Plomero · CDMX"
  demo: boolean;
}

export interface Perfil {
  id: string;
  rol: Rol;
  nombre: string;
  correo: string;
  telefono?: string;
  zona: string;
  estado: EstadoCuenta;
  alta: string; // fecha ISO
}

export interface Profesionista extends Perfil {
  oficio: string;
  titulo: string; // ej. "Plomero"
  especialidad: string; // ej. "Especialista en plomería"
  experiencia: number;
  descripcion: string;
  calificacion: number;
  servicios: number;
  resenas: number;
  confianza: number;
  respondeEn?: string;
  lema?: string; // resumen corto para la búsqueda
  foto?: string; // URL de la foto de perfil (Supabase Storage)
}

export interface Concepto {
  concepto: string;
  cantidad: number;
  precio: number;
}

export interface Cotizacion {
  conceptos: Concepto[];
  notas?: string;
  enviada: string; // fecha ISO
  validaDias: number;
}

export interface Solicitud {
  folio: string;
  titulo: string;
  oficio: string;
  descripcion: string;
  clienteId: string;
  profesionistaId: string;
  direccion: string;
  fecha: string; // fecha y hora ISO de la visita
  estado: EstadoSolicitud;
  creada: string;
  cotizacion?: Cotizacion;
  llegada?: string;
  avance?: number;
  motivo?: string;
}

export interface CambioEstado {
  estado: EstadoSolicitud;
  fecha: string;
  texto: string;
}

export interface Resena {
  autor: string;
  fecha: string;
  estrellas: number;
  comentario: string;
  servicio: string;
}
