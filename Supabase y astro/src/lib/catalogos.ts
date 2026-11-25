// Listas fijas que usan los formularios. Los oficios también están en la tabla "oficios".
export const OFICIOS = ['Plomería', 'Electricidad', 'Pintura', 'Carpintería', 'Albañilería'];

export const ZONAS = [
  'Benito Juárez, CDMX', 'Coyoacán, CDMX', 'Del Valle, CDMX', 'Narvarte, CDMX', 'Portales, CDMX',
];

/** Icono según el oficio. */
export const ICONO_OFICIO: Record<string, string> = {
  Plomería: 'wrench', Electricidad: 'zap', Pintura: 'paintbrush', Carpintería: 'hammer', Albañilería: 'hammer',
};

/** Contraseña de las cuentas de ejemplo (supabase/seed.sql). */
export const CONTRASENA_PRUEBA = 'QuickWork2026';

/** Cuentas de ejemplo que se muestran en el login para probar el sistema. */
export const CUENTAS_PRUEBA = [
  { rol: 'Cliente', nombre: 'Mariana López', correo: 'mariana.lopez@correo.mx' },
  { rol: 'Profesionista', nombre: 'Alejandro Ramírez', correo: 'alejandro.ramirez@correo.mx' },
  { rol: 'Administrador', nombre: 'Andrea Ortiz', correo: 'andrea.ortiz@quickwork.mx' },
];
