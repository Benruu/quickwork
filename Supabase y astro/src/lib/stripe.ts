// Cliente de Stripe (solo servidor). Usar SIEMPRE llaves de prueba (sk_test_...) en este proyecto.
import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from './config';

let instancia: Stripe | null = null;

export function stripe(): Stripe {
  if (!STRIPE_SECRET_KEY) throw new Error('Falta STRIPE_SECRET_KEY en el .env');
  if (!STRIPE_SECRET_KEY.startsWith('sk_test_')) {
    // Protección para la demo escolar: nunca cobrar dinero real.
    throw new Error('Usa una llave de PRUEBA de Stripe (sk_test_...).');
  }
  instancia ??= new Stripe(STRIPE_SECRET_KEY);
  return instancia;
}

/** Stripe trabaja en centavos: $1,392.00 → 139200 */
export const aCentavos = (pesos: number) => Math.round(pesos * 100);
