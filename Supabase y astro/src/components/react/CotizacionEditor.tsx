// Isla de React: editor de cotización (conceptos, cantidades, precios) con totales en vivo.
// Se envía a /api/cotizaciones como JSON en un campo oculto. El servidor recalcula los totales.
import { useMemo, useState } from 'react';

interface Fila {
  id: number;
  concepto: string;
  cantidad: number;
  precio: number;
}

interface Props {
  folio: string;
  nombreCliente: string;
  inicial?: { concepto: string; cantidad: number; precio: number }[];
  notasIniciales?: string;
}

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const IVA = 0.16;
let siguienteId = 1;

export default function CotizacionEditor({ folio, nombreCliente, inicial = [], notasIniciales = '' }: Props) {
  const [filas, setFilas] = useState<Fila[]>(() =>
    (inicial.length ? inicial : [{ concepto: '', cantidad: 1, precio: 0 }]).map((f) => ({ ...f, id: siguienteId++ })),
  );

  const { subtotal, iva, total } = useMemo(() => {
    const subtotal = filas.reduce((s, f) => s + f.cantidad * f.precio, 0);
    const iva = Math.round(subtotal * IVA * 100) / 100;
    return { subtotal, iva, total: subtotal + iva };
  }, [filas]);

  const cambiar = (id: number, campo: keyof Fila, valor: string) =>
    setFilas((fs) => fs.map((f) => (f.id === id ? { ...f, [campo]: campo === 'concepto' ? valor : Math.max(0, Number(valor) || 0) } : f)));
  const agregar = () => setFilas((fs) => [...fs, { id: siguienteId++, concepto: '', cantidad: 1, precio: 0 }]);
  const quitar = (id: number) => setFilas((fs) => (fs.length > 1 ? fs.filter((f) => f.id !== id) : fs));

  const validas = filas.filter((f) => f.concepto.trim() && f.cantidad > 0 && f.precio > 0);
  const listo = validas.length > 0 && validas.length === filas.length;

  return (
    <form method="post" action="/api/cotizaciones" className="stack gap-20">
      <input type="hidden" name="folio" value={folio} />
      <input type="hidden" name="conceptos" value={JSON.stringify(validas.map(({ concepto, cantidad, precio }) => ({ concepto, cantidad, precio })))} />

      <div className="table-wrap">
        <table className="table cot-tabla">
          <thead>
            <tr>
              <th>Concepto</th>
              <th style={{ width: 80 }}>Cant.</th>
              <th style={{ width: 120 }}>Precio</th>
              <th className="num" style={{ width: 110 }}>Importe</th>
              <th style={{ width: 44 }}><span className="sr-only">Quitar</span></th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr key={f.id}>
                <td>
                  <input className="input cot-input" aria-label={`Concepto ${i + 1}`} value={f.concepto} placeholder="Ej. Mano de obra" onChange={(e) => cambiar(f.id, 'concepto', e.target.value)} />
                </td>
                <td>
                  <input className="input cot-input" type="number" min={1} aria-label={`Cantidad ${i + 1}`} value={f.cantidad} onChange={(e) => cambiar(f.id, 'cantidad', e.target.value)} />
                </td>
                <td>
                  <input className="input cot-input" type="number" min={0} step={10} aria-label={`Precio ${i + 1}`} value={f.precio} onChange={(e) => cambiar(f.id, 'precio', e.target.value)} />
                </td>
                <td className="num strong">{pesos.format(f.cantidad * f.precio)}</td>
                <td>
                  <button type="button" className="icon-btn" aria-label={`Quitar concepto ${i + 1}`} onClick={() => quitar(f.id)} disabled={filas.length === 1}>
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="link-btn" onClick={agregar}>+ Agregar concepto</button>

      <div className="cot-totales">
        <div className="row between"><span>Subtotal</span><span>{pesos.format(subtotal)}</span></div>
        <div className="row between"><span>IVA (16%)</span><span>{pesos.format(iva)}</span></div>
        <hr className="divider" />
        <div className="row between cot-total"><span>Total a pagar</span><span className="cot-monto">{pesos.format(total)}</span></div>
      </div>

      <div className="field">
        <label className="label" htmlFor="notas">Notas para {nombreCliente}</label>
        <textarea className="input" id="notas" name="notas" rows={3} maxLength={400} placeholder="Ej. Incluye reemplazo del sifón y prueba de hermeticidad." defaultValue={notasIniciales} />
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={!listo}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
        Enviar cotización
      </button>
    </form>
  );
}
