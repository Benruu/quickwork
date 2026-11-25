// Tipos que reflejan las tablas de supabase/schema.sql.
// Si cambian la base de datos, actualicen aquí primero.
// Las fechas llegan ya convertidas a la hora de la Ciudad de México con el formato "2026-11-24T16:00".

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
  detalle: string; // ej. "Cliente · Del Valle, CDMX"
  foto?: string; // URL lista para <img>
}

export interface Perfil {
  id: string;
  rol: Rol;
  nombre: string;
  correo: string;
  telefono?: string;
  zona: string;
  estado: EstadoCuenta;
  alta: string;
  foto?: string; // URL lista para <img>
  preferencias: Record<string, boolean>;
  motivoRechazo?: string;
  oficio?: string; // solo profesionistas
}

export interface Profesionista extends Perfil {
  oficio: string;
  titulo: string; // ej. "Plomero"
  especialidad: string; // ej. "Especialista en plomería"
  experiencia: number;
  descripcion: string;
  lema?: string;
  calificacion: number;
  servicios: number;
  resenas: number;
  cumplimiento: number; // % de servicios completados sin cancelar
  confianza: number; // índice 0–100
}

export interface Concepto {
  concepto: string;
  cantidad: number;
  precio: number;
}

export interface Cotizacion {
  conceptos: Concepto[];
  notas?: string;
  enviada: string;
  validaDias: number;
}

export interface Solicitud {
  id: string;
  folio: string;
  titulo: string;
  oficio: string;
  descripcion: string;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono?: string;
  profesionistaId: string;
  profesionistaNombre: string;
  direccion: string;
  fecha: string; // fecha y hora de la visita
  estado: EstadoSolicitud;
  creada: string;
  cotizacion?: Cotizacion;
  llegada?: string;
  motivo?: string;
  estrellas?: number; // calificación, si ya la tiene
}

export interface CambioEstado {
  estado: EstadoSolicitud;
  anterior?: EstadoSolicitud;
  fecha: string;
  texto: string;
}

export interface Avance {
  fecha: string;
  texto: string;
  avance: number;
  finEstimado?: string; // "17:00"
}

export interface FotoEvidencia {
  src: string;
  texto: string;
  fecha: string;
}

export interface Evidencia {
  antes?: FotoEvidencia;
  despues?: FotoEvidencia;
  descripcion: string;
}

export interface Resena {
  autor: string;
  fecha: string;
  estrellas: number;
  comentario: string;
  servicio: string;
}

export interface Documento {
  id: number;
  tipo: 'ine' | 'certificado';
  nombre: string;
  mime: string;
  tamano: number;
  subido: string;
  url?: string;
}

export interface Direccion {
  id: number;
  etiqueta: string;
  calle: string;
  colonia?: string;
  alcaldia?: string;
  cp?: string;
  indicaciones?: string;
  predeterminada: boolean;
}
