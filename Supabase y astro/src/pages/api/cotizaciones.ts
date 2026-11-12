// POST /api/cotizaciones — el profesionista envía su cotización (la solicitud pasa a "por_confirmar").
import type { APIRoute } from 'astro';
import { usaSupabase } from '../../lib/config';
import { supabaseServidor } from '../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  if (locals.usuario?.rol !== 'profesionista') return redirect('/login', 303);
  const form = await request.formData();

  // Validar conceptos en el servidor (nunca confiar en el navegador).
  let conceptos: { concepto: string; cantidad: number; precio: number }[] = [];
  try {
    conceptos = JSON.parse(String(form.get('conceptos') ?? '[]'))
      .map((c: { concepto: unknown; cantidad: unknown; precio: unknown }) => ({
        concepto: String(c.concepto).slice(0, 120),
        cantidad: Math.max(1, Math.floor(Number(c.cantidad))),
        precio: Math.max(0, Math.round(Number(c.precio) * 100) / 100),
      }))
      .filter((c: { concepto: string; precio: number }) => c.concepto && c.precio > 0);
  } catch {
    conceptos = [];
  }
  if (conceptos.length === 0) return redirect('/profesionista/cotizar?aviso=error', 303);
  if (!usaSupabase) return redirect('/profesionista/solicitudes?aviso=cotizacion', 303);

  const { error } = await supabaseServidor(request, cookies).rpc('enviar_cotizacion', {
    p_folio: String(form.get('folio')),
    p_conceptos: conceptos,
    p_notas: String(form.get('notas') ?? '').slice(0, 400),
  });
  return redirect(`/profesionista/solicitudes?aviso=${error ? 'error' : 'cotizacion'}`, 303);
};
