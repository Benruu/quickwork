// Isla de React: zona para elegir fotos con vista previa y validación de tamaño.
// El <input type="file"> va dentro del <form>, así que las fotos se envían con el formulario.
import { useRef, useState } from 'react';

interface Props {
  name: string;
  titulo: string;
  ayuda?: string;
  maxMB?: number;
  multiple?: boolean;
  aceptar?: string;
}

interface Vista {
  url: string;
  nombre: string;
  tamano: string;
}

export default function SubirFotos({ name, titulo, ayuda = 'JPG o PNG · Máximo 10 MB por foto', maxMB = 10, multiple = true, aceptar = 'image/jpeg,image/png' }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [vistas, setVistas] = useState<Vista[]>([]);
  const [error, setError] = useState('');

  const alCambiar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = Array.from(e.target.files ?? []);
    const grandes = archivos.filter((f) => f.size > maxMB * 1024 * 1024);
    if (grandes.length) {
      setError(`${grandes[0].name} pesa más de ${maxMB} MB.`);
      e.target.value = '';
      setVistas([]);
      return;
    }
    setError('');
    setVistas(
      archivos.map((f) => ({
        url: f.type.startsWith('image/') ? URL.createObjectURL(f) : '',
        nombre: f.name,
        tamano: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
      })),
    );
  };

  return (
    <div className="subir">
      {vistas.map((v) => (
        <figure key={v.url || v.nombre} className="subir-vista">
          {v.url ? <img src={v.url} alt={v.nombre} /> : <div className="foto" style={{ height: 96 }}>{v.nombre}</div>}
          <figcaption className="tiny muted">
            {v.nombre} · {v.tamano}
          </figcaption>
        </figure>
      ))}
      <label className="subir-zona">
        <input ref={input} type="file" name={name} accept={aceptar} multiple={multiple} onChange={alCambiar} className="sr-only" />
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" />
          <path d="M16 5h6M19 2v6" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
        </svg>
        <span className="subir-titulo">{titulo}</span>
        <span className="tiny muted">{ayuda}</span>
        {error && <span className="tiny" style={{ color: 'var(--danger)' }} role="alert">{error}</span>}
      </label>
    </div>
  );
}
