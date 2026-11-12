// Isla de React: calificación con estrellas, aspectos destacados y comentario.
// Se envía como formulario normal a /api/calificaciones.
import { useState } from 'react';

const TEXTOS = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente servicio'];
const ASPECTOS = [
  { clave: 'puntual', texto: 'Puntual' },
  { clave: 'trabajo_limpio', texto: 'Trabajo limpio' },
  { clave: 'precio_claro', texto: 'Precio claro' },
];

export default function CalificacionForm({ folio }: { folio: string }) {
  const [estrellas, setEstrellas] = useState(0);
  const [hover, setHover] = useState(0);
  const [aspectos, setAspectos] = useState<string[]>([]);
  const visibles = hover || estrellas;

  const alternar = (clave: string) =>
    setAspectos((a) => (a.includes(clave) ? a.filter((x) => x !== clave) : [...a, clave]));

  return (
    <form method="post" action="/api/calificaciones" className="stack gap-16">
      <input type="hidden" name="folio" value={folio} />
      <input type="hidden" name="estrellas" value={estrellas} />
      {aspectos.map((a) => (
        <input key={a} type="hidden" name={a} value="1" />
      ))}

      <fieldset className="estrellas" onMouseLeave={() => setHover(0)}>
        <legend className="sr-only">Calificación de 1 a 5 estrellas</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={n <= visibles ? 'estrella on' : 'estrella'}
            aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
            aria-pressed={n <= estrellas}
            onMouseEnter={() => setHover(n)}
            onClick={() => setEstrellas(n)}
          >
            ★
          </button>
        ))}
      </fieldset>
      <span className="strong" style={{ color: 'var(--pri-ink)', minHeight: 21 }}>
        {visibles ? `${visibles} de 5 · ${TEXTOS[visibles]}` : 'Elige de 1 a 5 estrellas'}
      </span>

      <div className="row gap-8 wrap" role="group" aria-label="Aspectos destacados">
        {ASPECTOS.map((a) => (
          <button
            key={a.clave}
            type="button"
            className={aspectos.includes(a.clave) ? 'tab on' : 'tab'}
            aria-pressed={aspectos.includes(a.clave)}
            onClick={() => alternar(a.clave)}
            style={{ border: 0, cursor: 'pointer' }}
          >
            {a.texto}
          </button>
        ))}
      </div>

      <div className="field">
        <label className="label" htmlFor="comentario">Tu comentario</label>
        <textarea className="input" id="comentario" name="comentario" rows={3} maxLength={500} placeholder="Cuéntanos cómo fue el servicio." />
        <span className="hint">Tu reseña se publicará con tu nombre. No incluyas datos personales.</span>
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={!estrellas}>
        Publicar calificación
      </button>
    </form>
  );
}
