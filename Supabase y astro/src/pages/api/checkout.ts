// POST /api/checkout — el cliente acepta la cotización y la paga.
// Con llave de Stripe: Stripe Checkout (modo prueba) → el webhook marca la solicitud como "confirmado".
// Sin llave: pago simulado con la función SQL pagar_simulado() (también la pasa a "confirmado").
import type { APIRoute } from 'astro';
import { SITE_URL, usaStripe } from '../../lib/config';
import { totales } from '../../lib/formato';
import { conAviso } from '../../lib/rutas';
import { aCentavos, stripe } from '../../lib/stripe';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const usuario = locals.usuario;
  if (!usuario || usuario.rol !== 'cliente') return redirect('/login', 303);
  const folio = String((await request.formData()).get('folio') ?? '');
  const volver = `/cliente/solicitudes?folio=${folio}`;

  if (!usaStripe) {
    const { error } = await locals.sb.rpc('pagar_simulado', { p_folio: folio });
    return redirect(error ? conAviso(volver, '', error) : `/cliente/pago/exito?folio=${folio}`, 303);
  }

  // El precio SIEMPRE se calcula en el servidor. RLS garantiza que solo el dueño ve su solicitud.
  const { data } = await locals.sb
    .from('solicitudes')
    .select('titulo, estado, cotizaciones(cotizacion_conceptos(cantidad, precio))')
    .eq('folio', folio)
    .single();
  if (!data || data.estado !== 'por_confirmar') return redirect(conAviso(volver, '', { message: 'La cotización ya no está pendiente de pago' }), 303);
  const cot = Array.isArray(data.cotizaciones) ? data.cotizaciones[0] : data.cotizaciones;
  const total = totales((cot?.cotizacion_conceptos ?? []).map((c) => ({ cantidad: c.cantidad, precio: Number(c.precio) }))).total;

  const sesion = await stripe().checkout.sessions.create({
    mode: 'payment',
    currency: 'mxn',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'mxn',
        unit_amount: aCentavos(total),
        product_data: { name: `${folio} · ${data.titulo}`, description: 'Servicio a domicilio (incluye IVA)' },
      },
    }],
    metadata: { folio, cliente_id: usuario.id },
    success_url: `${SITE_URL}/cliente/pago/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/cliente/pago/cancelado?folio=${folio}`,
    locale: 'es-419',
  });
  return redirect(sesion.url!, 303);
};
