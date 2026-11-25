// ¿Qué servicios están configurados? Las llaves vienen del archivo .env.

export const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';
export const SUPABASE_SERVICE_ROLE_KEY = import.meta.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
export const STRIPE_SECRET_KEY = import.meta.env.STRIPE_SECRET_KEY ?? '';
export const STRIPE_WEBHOOK_SECRET = import.meta.env.STRIPE_WEBHOOK_SECRET ?? '';
export const SITE_URL = import.meta.env.PUBLIC_SITE_URL || 'http://localhost:4321';

/** true cuando hay URL y llave pública de Supabase. */
export const usaSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** true cuando hay llave secreta de Stripe (debe ser de prueba: sk_test_...). Sin ella, el pago es simulado. */
export const usaStripe = Boolean(STRIPE_SECRET_KEY);

/** Panel de inicio de cada rol. */
export const PANEL_POR_ROL = {
  cliente: '/cliente',
  profesionista: '/profesionista',
  admin: '/admin',
} as const;

/** Mostrar en el login las cuentas de ejemplo para probar el sistema (PUBLIC_CUENTAS_PRUEBA=no para ocultarlas). */
export const MOSTRAR_CUENTAS_PRUEBA = import.meta.env.PUBLIC_CUENTAS_PRUEBA !== 'no';
