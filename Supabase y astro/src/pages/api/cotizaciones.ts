// POST /api/cotizaciones — el profesionista envía su cotización (la solicitud pasa a "por_confirmar").
import type { APIRoute } from 'astro';
import { conAviso } from '../../lib/rutas';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  if (locals.usuario?.rol !== 'profesionista') return redirect('/login', 303);
  const form = await request.formData();
  const folio = String(form.get('folio') ?? '');

  // Validar conceptos en el servidor (nunca confiar en el navegador).
  let conceptos: { concepto: string; cantidad: number; precio: number }[] = [];
  try {
    conceptos = JSON.parse(String(form.get('conceptos') ?? '[]'))
      .map((c: { concepto: unknown; cantidad: unknown; precio: unknown }) => ({
        concepto: String(c.concepto ?? '').trim().slice(0, 120),
        cantidad: Math.max(1, Math.floor(Number(c.cantidad) || 1)),
        precio: Math.max(0, Math.round(Number(c.precio) * 100) / 100),
      }))
      .filter((c: { concepto: string; precio: number }) => c.concepto && c.precio > 0);
  } catch {
    conceptos = [];
  }
  if (conceptos.length === 0) {
    return redirect(conAviso(`/profesionista/cotizar?folio=${folio}`, '', { message: 'Agrega al menos un concepto con precio' }), 303);
  }

  const { error } = await locals.sb.rpc('enviar_cotizacion', {
    p_folio: folio,
    p_conceptos: conceptos,
    p_notas: String(form.get('notas') ?? '').slice(0, 400),
  });
  return redirect(conAviso(error ? `/profesionista/cotizar?folio=${folio}` : '/profesionista/solicitudes?f=aceptadas', 'cotizacion', error), 303);
};
