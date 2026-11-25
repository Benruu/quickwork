// Capa de datos: todas las lecturas de Supabase pasan por aquí.
// Cada página crea su acceso con `const d = datos(Astro.locals)`.
// Las políticas RLS de la base de datos deciden qué filas ve cada usuario,
// así que estas consultas no necesitan filtrar "por seguridad", solo por lo que la pantalla muestra.

import type { SupabaseClient } from '@supabase/supabase-js';
import { local, totales } from './formato';
import type {
  Avance, CambioEstado, Direccion, Documento, EstadoSolicitud, Evidencia, Perfil, Profesionista, Resena, Solicitud,
} from './tipos';

export { ICONO_OFICIO, OFICIOS, ZONAS } from './catalogos';

/** Total de la cotización (subtotal + IVA). 0 si aún no hay cotización. */
export const totalDe = (s: Solicitud) => (s.cotizacion ? totales(s.cotizacion.conceptos).total : 0);

/** Cuántas solicitudes hay en cada fase (para pestañas y tarjetas). */
export function conteoPorEstado(lista: Solicitud[]): Record<EstadoSolicitud | 'todas', number> {
  const base = { todas: lista.length, en_espera: 0, por_cotizar: 0, por_confirmar: 0, confirmado: 0, en_curso: 0, completado: 0, denegada: 0, cancelada: 0 };
  for (const s of lista) base[s.estado]++;
  return base;
}

// Consulta base de solicitudes: datos, nombres de cliente y profesionista, cotización y calificación.
const SELECT_SOLICITUD = `
  id, folio, titulo, oficio, descripcion, direccion, fecha, estado, motivo, llegada, creada, cliente_id, profesionista_id,
  cliente:perfiles!cliente_id(nombre, telefono),
  pro:perfiles!profesionista_id(nombre),
  cotizaciones(notas, enviada, valida_dias, cotizacion_conceptos(concepto, cantidad, precio, id)),
  calificaciones(estrellas)`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fila = Record<string, any>;
const uno = <T>(v: T | T[] | null | undefined): T | undefined => (Array.isArray(v) ? v[0] : v ?? undefined);

function aSolicitud(r: Fila): Solicitud {
  const cot = uno(r.cotizaciones) as Fila | undefined;
  const conceptos = ((cot?.cotizacion_conceptos ?? []) as Fila[])
    .sort((a, b) => a.id - b.id)
    .map((c) => ({ concepto: c.concepto, cantidad: c.cantidad, precio: Number(c.precio) }));
  const cliente = uno(r.cliente) as Fila | undefined;
  const pro = uno(r.pro) as Fila | undefined;
  return {
    id: r.id,
    folio: r.folio,
    titulo: r.titulo,
    oficio: r.oficio,
    descripcion: r.descripcion,
    direccion: r.direccion,
    fecha: local(r.fecha),
    estado: r.estado,
    motivo: r.motivo ?? undefined,
    llegada: r.llegada ? local(r.llegada) : undefined,
    creada: local(r.creada),
    clienteId: r.cliente_id,
    clienteNombre: cliente?.nombre ?? 'Cuenta eliminada',
    clienteTelefono: cliente?.telefono ?? undefined,
    profesionistaId: r.profesionista_id,
    profesionistaNombre: pro?.nombre ?? 'Cuenta eliminada',
    cotizacion: cot && conceptos.length
      ? { conceptos, notas: cot.notas ?? undefined, enviada: local(cot.enviada), validaDias: cot.valida_dias }
      : undefined,
    estrellas: (uno(r.calificaciones) as Fila | undefined)?.estrellas,
  };
}

const ESPECIALIDAD: Record<string, string> = {
  Plomería: 'Especialista en plomería', Electricidad: 'Especialista en electricidad', Pintura: 'Especialista en pintura',
  Carpintería: 'Especialista en carpintería', Albañilería: 'Especialista en albañilería',
};

export function datos(locals: App.Locals) {
  const sb = locals.sb as SupabaseClient;

  /** URL para mostrar un archivo: las rutas que empiezan con "/" son imágenes del sitio; las demás, archivos privados de Storage. */
  async function url(bucket: string, ruta?: string | null): Promise<string | undefined> {
    if (!ruta) return undefined;
    if (ruta.startsWith('/')) return ruta;
    const { data } = await sb.storage.from(bucket).createSignedUrl(ruta, 60 * 60);
    return data?.signedUrl;
  }

  async function aProfesionista(r: Fila): Promise<Profesionista> {
    return {
      id: r.id, rol: 'profesionista', nombre: r.nombre, correo: r.correo ?? '', telefono: r.telefono ?? undefined,
      zona: r.zona ?? '', estado: r.estado, alta: local(r.alta), foto: await url('fotos-perfil', r.foto), preferencias: {},
      oficio: r.oficio, titulo: r.titulo, especialidad: ESPECIALIDAD[r.oficio] ?? r.oficio, experiencia: r.experiencia,
      descripcion: r.descripcion ?? '', lema: r.lema ?? undefined,
      calificacion: Number(r.calificacion), servicios: Number(r.servicios), resenas: Number(r.resenas),
      cumplimiento: Number(r.cumplimiento), confianza: Number(r.confianza),
    };
  }

  async function lista(consulta: PromiseLike<{ data: Fila[] | null }>) {
    const { data } = await consulta;
    return (data ?? []).map(aSolicitud);
  }

  return {
    /** Perfil de cualquier usuario visible para quien consulta. */
    async perfil(id: string): Promise<Perfil | undefined> {
      const { data: r } = await sb.from('perfiles').select('*, profesionistas(oficio)').eq('id', id).maybeSingle();
      if (!r) return undefined;
      return {
        id: r.id, rol: r.rol, nombre: r.nombre, correo: r.correo ?? '', telefono: r.telefono ?? undefined, zona: r.zona ?? '',
        estado: r.estado, alta: local(r.alta), foto: await url('fotos-perfil', r.foto), preferencias: r.preferencias ?? {},
        motivoRechazo: r.motivo_rechazo ?? undefined, oficio: (uno(r.profesionistas) as Fila | undefined)?.oficio,
      };
    },

    /** Todas las cuentas (solo el admin ve todas). */
    async cuentas(): Promise<Perfil[]> {
      const { data } = await sb.from('perfiles').select('*, profesionistas(oficio)').order('alta', { ascending: false });
      return (data ?? []).map((r) => ({
        id: r.id, rol: r.rol, nombre: r.nombre, correo: r.correo ?? '', telefono: r.telefono ?? undefined, zona: r.zona ?? '',
        estado: r.estado, alta: local(r.alta), preferencias: r.preferencias ?? {}, motivoRechazo: r.motivo_rechazo ?? undefined,
        oficio: (uno(r.profesionistas) as Fila | undefined)?.oficio,
      }));
    },

    /** Un profesionista con su reputación. */
    async profesionista(id: string): Promise<Profesionista | undefined> {
      const { data } = await sb.rpc('profesionistas_info').eq('id', id).maybeSingle();
      return data ? aProfesionista(data as Fila) : undefined;
    },

    /** Búsqueda del cliente: solo profesionistas aprobados, mejor reputación primero. */
    async buscarProfesionistas(f: { oficio?: string; zona?: string; minimo?: number }): Promise<Profesionista[]> {
      let q = sb.rpc('profesionistas_info').eq('estado', 'aprobada');
      if (f.oficio) q = q.eq('oficio', f.oficio);
      if (f.zona) q = q.eq('zona', f.zona);
      if (f.minimo) q = q.gte('calificacion', f.minimo);
      const { data } = await q.order('confianza', { ascending: false }).order('calificacion', { ascending: false });
      return Promise.all(((data ?? []) as Fila[]).map(aProfesionista));
    },

    /** Profesionistas que esperan revisión del admin. */
    async profesionistasPendientes(): Promise<Profesionista[]> {
      const { data } = await sb.rpc('profesionistas_info').eq('estado', 'pendiente').order('alta', { ascending: false });
      return Promise.all(((data ?? []) as Fila[]).map(aProfesionista));
    },

    /** Todas las solicitudes visibles (el admin ve todas; cada usuario, las suyas). */
    solicitudes(estados?: EstadoSolicitud[]) {
      let q = sb.from('solicitudes').select(SELECT_SOLICITUD);
      if (estados) q = q.in('estado', estados);
      return lista(q.order('creada', { ascending: false }));
    },

    async solicitud(folio: string): Promise<Solicitud | undefined> {
      const { data } = await sb.from('solicitudes').select(SELECT_SOLICITUD).eq('folio', folio).maybeSingle();
      return data ? aSolicitud(data) : undefined;
    },

    solicitudesDeCliente(id: string, estados?: EstadoSolicitud[]) {
      let q = sb.from('solicitudes').select(SELECT_SOLICITUD).eq('cliente_id', id);
      if (estados) q = q.in('estado', estados);
      return lista(q.order('fecha'));
    },

    solicitudesDeProfesionista(id: string, estados?: EstadoSolicitud[]) {
      let q = sb.from('solicitudes').select(SELECT_SOLICITUD).eq('profesionista_id', id);
      if (estados) q = q.in('estado', estados);
      return lista(q.order('fecha'));
    },

    /** Servicio en curso del cliente o, si no hay, su próxima visita pagada. */
    async servicioActivoCliente(id: string): Promise<Solicitud | undefined> {
      const activos = await lista(
        sb.from('solicitudes').select(SELECT_SOLICITUD).eq('cliente_id', id).in('estado', ['en_curso', 'confirmado']).order('fecha'),
      );
      return activos.find((s) => s.estado === 'en_curso') ?? activos[0];
    },

    /** Servicios del profesionista que están en curso (para registrar avance y evidencia). */
    serviciosEnCurso(id: string) {
      return lista(sb.from('solicitudes').select(SELECT_SOLICITUD).eq('profesionista_id', id).eq('estado', 'en_curso').order('fecha'));
    },

    /** Visitas pagadas a las que el profesionista aún no llega (Notificar llegada). */
    visitasPorLlegar(id: string) {
      return lista(sb.from('solicitudes').select(SELECT_SOLICITUD).eq('profesionista_id', id).eq('estado', 'confirmado').order('fecha'));
    },

    /** Servicios completados del cliente, del más reciente al más antiguo. */
    historialCliente(id: string) {
      return lista(
        sb.from('solicitudes').select(SELECT_SOLICITUD).eq('cliente_id', id).eq('estado', 'completado').order('fecha', { ascending: false }),
      );
    },

    /** Cambios de fase de una solicitud, del más reciente al más antiguo. */
    async historialEstados(solicitudId: string): Promise<CambioEstado[]> {
      const { data } = await sb
        .from('historial_estados')
        .select('estado_anterior, estado_nuevo, motivo, fecha, usuario:perfiles(nombre, rol)')
        .eq('solicitud_id', solicitudId)
        .order('fecha', { ascending: false });
      const ROL: Record<string, string> = { admin: 'administración', cliente: 'el cliente', profesionista: 'el profesionista' };
      return (data ?? []).map((h: Fila) => {
        const u = uno(h.usuario) as Fila | undefined;
        const quien = u ? `${u.nombre} (${ROL[u.rol] ?? u.rol})` : 'El sistema';
        return {
          estado: h.estado_nuevo, anterior: h.estado_anterior ?? undefined, fecha: local(h.fecha),
          texto: h.estado_anterior ? `${quien}${h.motivo ? `: ${h.motivo}` : ''}` : `${quien} creó la solicitud.`,
        };
      });
    },

    /** Últimos cambios de fase en toda la plataforma (panel del admin). */
    async actividadReciente(limite = 5) {
      const { data } = await sb
        .from('historial_estados')
        .select('estado_nuevo, motivo, fecha, usuario:perfiles(nombre), solicitud:solicitudes(folio, titulo)')
        .order('fecha', { ascending: false })
        .limit(limite);
      const VERBO: Record<string, string> = {
        en_espera: 'creó la solicitud', por_cotizar: 'aceptó la solicitud', por_confirmar: 'envió la cotización de',
        confirmado: 'pagó la cotización de', en_curso: 'notificó su llegada a', completado: 'subió la evidencia de',
        denegada: 'denegó', cancelada: 'canceló',
      };
      return (data ?? []).map((h: Fila) => {
        const quien = (uno(h.usuario) as Fila | undefined)?.nombre ?? 'El sistema';
        const sol = uno(h.solicitud) as Fila | undefined;
        return {
          estado: h.estado_nuevo as EstadoSolicitud, fecha: local(h.fecha), folio: sol?.folio ?? '',
          texto: `${quien} ${VERBO[h.estado_nuevo] ?? 'cambió'} ${sol?.folio ?? ''}${h.motivo && ['denegada', 'cancelada'].includes(h.estado_nuevo) ? `: ${h.motivo}` : ''}.`,
        };
      });
    },

    async avancesDe(solicitudId: string): Promise<Avance[]> {
      const { data } = await sb.from('avances').select('*').eq('solicitud_id', solicitudId).order('fecha', { ascending: false });
      return (data ?? []).map((a: Fila) => ({
        fecha: local(a.fecha), texto: a.mensaje, avance: a.avance ?? 0, finEstimado: a.fin_estimado?.slice(0, 5),
      }));
    },

    /** Fotos de "antes" y "después" del servicio (última de cada tipo). */
    async evidenciaDe(solicitudId: string): Promise<Evidencia | undefined> {
      const { data } = await sb.from('evidencias').select('*').eq('solicitud_id', solicitudId).order('subida', { ascending: false });
      if (!data?.length) return undefined;
      const foto = async (tipo: string) => {
        const e = data.find((x: Fila) => x.tipo === tipo);
        return e ? { src: (await url('evidencias', e.ruta)) ?? '', texto: tipo === 'antes' ? 'Antes' : 'Después', fecha: local(e.subida) } : undefined;
      };
      return { antes: await foto('antes'), despues: await foto('despues'), descripcion: data[0].descripcion ?? '' };
    },

    /** Fotos que el cliente adjuntó a su solicitud. */
    async fotosSolicitud(solicitudId: string): Promise<string[]> {
      const { data } = await sb.from('solicitud_fotos').select('ruta').eq('solicitud_id', solicitudId);
      const urls = await Promise.all((data ?? []).map((f: Fila) => url('solicitudes', f.ruta)));
      return urls.filter((u): u is string => Boolean(u));
    },

    /** Reseñas que recibió un profesionista. */
    async resenasDe(profesionistaId: string): Promise<Resena[]> {
      const { data } = await sb
        .from('calificaciones')
        .select('estrellas, comentario, creada, solicitudes!inner(titulo, profesionista_id, cliente:perfiles!cliente_id(nombre))')
        .eq('solicitudes.profesionista_id', profesionistaId)
        .order('creada', { ascending: false });
      return (data ?? []).map((c: Fila) => {
        const s = uno(c.solicitudes) as Fila;
        return {
          autor: (uno(s?.cliente) as Fila | undefined)?.nombre ?? 'Cliente de QuickWork', fecha: local(c.creada),
          estrellas: c.estrellas, comentario: c.comentario ?? '', servicio: s?.titulo ?? '',
        };
      });
    },

    /** INE y certificados de un profesionista (solo dueño y admin). */
    async documentosDe(perfilId: string): Promise<Documento[]> {
      const { data } = await sb.from('documentos').select('*').eq('perfil_id', perfilId).order('subido');
      return Promise.all((data ?? []).map(async (d: Fila) => ({
        id: d.id, tipo: d.tipo, nombre: d.nombre ?? 'archivo', mime: d.mime ?? '', tamano: d.tamano ?? 0, subido: local(d.subido),
        url: await url('documentos', d.ruta),
      })));
    },

    async direcciones(perfilId: string): Promise<Direccion[]> {
      const { data } = await sb.from('direcciones').select('*').eq('perfil_id', perfilId).order('predeterminada', { ascending: false }).order('id');
      return (data ?? []).map((d: Fila) => ({
        id: d.id, etiqueta: d.etiqueta, calle: d.calle, colonia: d.colonia ?? undefined, alcaldia: d.alcaldia ?? undefined,
        cp: d.cp ?? undefined, indicaciones: d.indicaciones ?? undefined, predeterminada: d.predeterminada,
      }));
    },

    /** Último pago registrado de una solicitud. */
    async pagoDe(folio: string): Promise<{ monto: number; fecha: string; simulado: boolean } | undefined> {
      const { data } = await sb.from('pagos').select('*').eq('folio', folio).order('creado', { ascending: false }).limit(1).maybeSingle();
      return data ? { monto: Number(data.monto), fecha: local(data.creado), simulado: String(data.stripe_session_id).startsWith('simulado') } : undefined;
    },

    /** ¿El sistema está en modo de pago simulado? (tabla ajustes) */
    async pagoSimulado(): Promise<boolean> {
      const { data } = await sb.from('ajustes').select('valor').eq('clave', 'pago_simulado').maybeSingle();
      return data?.valor === true;
    },
  };
}

export type Datos = ReturnType<typeof datos>;
