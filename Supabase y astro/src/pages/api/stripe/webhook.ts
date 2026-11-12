// POST /api/stripe/webhook — Stripe avisa aquí cuando un pago se completa.
// Local: stripe listen --forward-to localhost:4321/api/stripe/webhook
import type { APIRoute } from 'astro';
import { STRIPE_WEBHOOK_SECRET, usaSupabase } from '../../../lib/config';
import { stripe } from '../../../lib/stripe';
import { supabaseAdmin } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
  const firma = request.headers.get('stripe-signature');
  if (!firma || !STRIPE_WEBHOOK_SECRET) return new Response('Falta firma', { status: 400 });

  // Para validar la firma se necesita el cuerpo tal cual llegó.
  const cuerpo = await request.text();
  let evento;
  try {
    evento = await stripe().webhooks.constructEventAsync(cuerpo, firma, STRIPE_WEBHOOK_SECRET);
  } catch {
    return new Response('Firma inválida', { status: 400 });
  }

  if (evento.type === 'checkout.session.completed') {
    const sesion = evento.data.object;
    const folio = sesion.metadata?.folio;
    if (folio && sesion.payment_status === 'paid' && usaSupabase) {
      const db = supabaseAdmin();
      // Registrar el pago (stripe_session_id es único: si Stripe reintenta, no se duplica).
      await db.from('pagos').upsert(
        { folio, stripe_session_id: sesion.id, monto: (sesion.amount_total ?? 0) / 100, moneda: sesion.currency, estado: 'pagado' },
        { onConflict: 'stripe_session_id' },
      );
      // Pasar la solicitud a "confirmado" y dejarlo en el historial.
      await db.rpc('confirmar_pago', { p_folio: folio });
    }
  }

  return new Response('ok');
};
