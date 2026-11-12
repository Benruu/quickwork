// POST /api/checkout — el cliente acepta la cotización y la paga con Stripe Checkout (modo prueba).
// Flujo: este endpoint crea la sesión de pago → Stripe cobra → el webhook (/api/stripe/webhook)
// marca la solicitud como "confirmado". La página de éxito solo muestra el resultado.
import type { APIRoute } from 'astro';
import { SITE_URL, usaStripe, usaSupabase } from '../../lib/config';
import { solicitud as solicitudEjemplo, totalDe } from '../../lib/datos';
import { totales } from '../../lib/formato';
import { aCentavos, stripe } from '../../lib/stripe';
import { supabaseServidor } from '../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const usuario = locals.usuario;
  if (!usuario || usuario.rol !== 'cliente') return redirect('/login', 303);

  const folio = String((await request.formData()).get('folio') ?? '');

  // 1) Buscar la solicitud y su total. El precio SIEMPRE se calcula en el servidor.
  let titulo = '';
  let total = 0;
  if (usaSupabase) {
    const supabase = supabaseServidor(request, cookies);
    const { data } = await supabase
      .from('solicitudes')
      .select('titulo, estado, cotizaciones(cotizacion_conceptos(cantidad, precio))')
      .eq('folio', folio)
      .single();
    // RLS garantiza que solo el dueño la ve.
    if (!data || data.estado !== 'por_confirmar') return redirect('/cliente/solicitudes?aviso=error', 303);
    const cot = Array.isArray(data.cotizaciones) ? data.cotizaciones[0] : data.cotizaciones;
    titulo = data.titulo;
    total = totales(cot?.cotizacion_conceptos ?? []).total;
  } else {
    const s = solicitudEjemplo(folio);
    if (!s || s.clienteId !== usuario.id || s.estado !== 'por_confirmar') return redirect('/cliente/solicitudes?aviso=error', 303);
    titulo = s.titulo;
    total = totalDe(s);
  }

  // 2) Sin llave de Stripe: se simula el pago.
  if (!usaStripe) return redirect(`/cliente/pago/exito?demo=1&folio=${folio}`, 303);

  // 3) Crear la sesión de Stripe Checkout.
  const sesion = await stripe().checkout.sessions.create({
    mode: 'payment',
    currency: 'mxn',
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'mxn',
          unit_amount: aCentavos(total),
          product_data: { name: `${folio} · ${titulo}`, description: 'Servicio a domicilio (incluye IVA)' },
        },
      },
    ],
    metadata: { folio, cliente_id: usuario.id },
    success_url: `${SITE_URL}/cliente/pago/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/cliente/pago/cancelado?folio=${folio}`,
    locale: 'es-419',
  });

  return redirect(sesion.url!, 303);
};
