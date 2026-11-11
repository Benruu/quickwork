-- =====================================================================
-- QuickWork · Esquema de base de datos para Supabase (PostgreSQL)
-- Cómo usarlo: Supabase > SQL Editor > pega todo este archivo > Run.
-- Orden: tipos, tablas, funciones, triggers, vistas, seguridad (RLS) y Storage.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------
create type rol as enum ('cliente', 'profesionista', 'admin');
create type estado_cuenta as enum ('activa', 'pendiente', 'aprobada', 'rechazada', 'suspendida');
create type estado_solicitud as enum (
  'en_espera', 'por_cotizar', 'por_confirmar', 'confirmado', 'en_curso', 'completado', 'denegada', 'cancelada'
);

-- ---------------------------------------------------------------------
-- 2. Tablas
-- ---------------------------------------------------------------------

-- Catálogo de oficios (la búsqueda usa una lista, no texto libre)
create table oficios (
  nombre text primary key,
  titulo text not null -- "Plomero", "Electricista"…
);
insert into oficios (nombre, titulo) values
  ('Plomería', 'Plomero'), ('Electricidad', 'Electricista'), ('Pintura', 'Pintor'),
  ('Carpintería', 'Carpintero'), ('Albañilería', 'Albañil');

-- Un perfil por usuario de Supabase Auth
create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol rol not null default 'cliente',
  nombre text not null check (char_length(nombre) between 2 and 80),
  telefono text,
  zona text,
  estado estado_cuenta not null default 'activa',
  motivo_rechazo text,
  preferencias jsonb not null default '{}',
  foto text, -- ruta en el bucket "fotos-perfil"
  alta timestamptz not null default now()
);

-- Datos extra de los profesionistas
create table profesionistas (
  id uuid primary key references perfiles (id) on delete cascade,
  oficio text not null references oficios (nombre) on update cascade,
  experiencia smallint not null default 0 check (experiencia >= 0),
  descripcion text not null default ''
);

create table direcciones (
  id bigint generated always as identity primary key,
  perfil_id uuid not null references perfiles (id) on delete cascade,
  etiqueta text not null default 'Casa',
  calle text not null,
  colonia text,
  alcaldia text,
  cp text,
  indicaciones text,
  predeterminada boolean not null default false
);

-- INE y certificados: el archivo va en Storage (bucket privado "documentos"); aquí, su registro
create table documentos (
  id bigint generated always as identity primary key,
  perfil_id uuid not null references perfiles (id) on delete cascade,
  tipo text not null check (tipo in ('ine', 'certificado')),
  ruta text not null,
  nombre text,
  mime text,
  tamano integer check (tamano <= 10485760),
  subido timestamptz not null default now()
);

-- Folios legibles: QW-2061, QW-2062…
create sequence folio_seq start 2061;

create table solicitudes (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique default 'QW-' || nextval('folio_seq'),
  cliente_id uuid not null references perfiles (id) on delete cascade,
  profesionista_id uuid not null references perfiles (id) on delete cascade,
  oficio text not null references oficios (nombre),
  titulo text not null check (char_length(titulo) <= 80),
  descripcion text not null check (char_length(descripcion) <= 600),
  direccion text not null,
  fecha timestamptz not null, -- fecha y hora de la visita
  estado estado_solicitud not null default 'en_espera',
  motivo text, -- motivo de denegación o cancelación
  llegada timestamptz, -- se llena al pasar a "en_curso"
  creada timestamptz not null default now()
);
create index on solicitudes (cliente_id);
create index on solicitudes (profesionista_id);
create index on solicitudes (estado);

create table solicitud_fotos (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null references solicitudes (id) on delete cascade,
  ruta text not null,
  tipo text not null default 'cliente'
);

-- Una cotización por solicitud; sus conceptos en otra tabla
create table cotizaciones (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null unique references solicitudes (id) on delete cascade,
  notas text,
  enviada timestamptz not null default now(),
  valida_dias smallint not null default 7
);

create table cotizacion_conceptos (
  id bigint generated always as identity primary key,
  cotizacion_id bigint not null references cotizaciones (id) on delete cascade,
  concepto text not null,
  cantidad integer not null check (cantidad > 0),
  precio numeric(10, 2) not null check (precio >= 0)
);

-- Cada cambio de fase queda aquí: quién, cuándo, de qué fase a cuál y por qué
create table historial_estados (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null references solicitudes (id) on delete cascade,
  estado_anterior estado_solicitud,
  estado_nuevo estado_solicitud not null,
  usuario_id uuid references perfiles (id) on delete set null, -- null = sistema (p. ej. Stripe)
  motivo text,
  fecha timestamptz not null default now()
);

-- Mensajes de avance durante el servicio
create table avances (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null references solicitudes (id) on delete cascade,
  mensaje text not null,
  avance smallint check (avance between 0 and 100),
  fecha timestamptz not null default now()
);

create table evidencias (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null references solicitudes (id) on delete cascade,
  tipo text not null check (tipo in ('antes', 'despues')),
  ruta text not null,
  descripcion text,
  subida timestamptz not null default now()
);

-- Una calificación por servicio (UNIQUE)
create table calificaciones (
  id bigint generated always as identity primary key,
  solicitud_id uuid not null unique references solicitudes (id) on delete cascade,
  estrellas smallint not null check (estrellas between 1 and 5),
  puntual boolean not null default false,
  trabajo_limpio boolean not null default false,
  precio_claro boolean not null default false,
  comentario text check (char_length(comentario) <= 500),
  creada timestamptz not null default now()
);

-- Pagos de Stripe (modo prueba). stripe_session_id único = no se duplica si Stripe reintenta el webhook
create table pagos (
  id bigint generated always as identity primary key,
  folio text not null references solicitudes (folio) on delete cascade,
  stripe_session_id text not null unique,
  monto numeric(10, 2) not null,
  moneda text not null default 'mxn',
  estado text not null default 'pagado',
  creado timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Funciones de apoyo
-- ---------------------------------------------------------------------

-- ¿Quien llama es un admin activo?
create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'admin' and estado = 'activa');
$$;

-- ¿Quien llama puede ver esta solicitud? (cliente, profesionista asignado o admin)
create or replace function puede_ver_solicitud(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select es_admin() or exists (
    select 1 from solicitudes s where s.id = p_id and auth.uid() in (s.cliente_id, s.profesionista_id)
  );
$$;

-- ¿La llamada viene del servidor con la llave de servicio, o del SQL Editor?
-- Se usa session_user (no current_user) porque dentro de una función SECURITY DEFINER
-- current_user siempre es el dueño (postgres) y cualquiera pasaría como "sistema".
create or replace function es_sistema() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'role', '') = 'service_role' or session_user in ('postgres', 'supabase_admin');
$$;

-- ---------------------------------------------------------------------
-- 4. Triggers
-- ---------------------------------------------------------------------

-- Al registrarse alguien en Auth, se crea su perfil.
-- El rol "admin" SOLO se puede asignar con app_metadata (lo pone la llave de servicio),
-- nunca con los datos que manda el navegador al registrarse.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_rol rol;
  v_oficio text;
begin
  v_rol := case
    when new.raw_app_meta_data ->> 'rol' in ('cliente', 'profesionista', 'admin') then (new.raw_app_meta_data ->> 'rol')::rol
    when new.raw_user_meta_data ->> 'rol' = 'profesionista' then 'profesionista'
    else 'cliente'
  end;

  insert into perfiles (id, rol, nombre, telefono, zona, estado)
  values (
    new.id, v_rol,
    coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'telefono',
    new.raw_user_meta_data ->> 'zona',
    (case when v_rol = 'profesionista' then 'pendiente' else 'activa' end)::estado_cuenta
  );

  if v_rol = 'profesionista' then
    select nombre into v_oficio from oficios where nombre = new.raw_user_meta_data ->> 'oficio';
    insert into profesionistas (id, oficio) values (new.id, coalesce(v_oficio, 'Plomería'));
  end if;
  return new;
end $$;

create trigger al_crear_usuario after insert on auth.users
  for each row execute function handle_new_user();

-- Un usuario puede editar su perfil, pero NO su rol, su estado ni el motivo de rechazo.
create or replace function proteger_perfil() returns trigger
language plpgsql set search_path = public as $$
begin
  if es_sistema() or es_admin() then return new; end if;
  new.rol := old.rol;
  new.estado := old.estado;
  new.motivo_rechazo := old.motivo_rechazo;
  return new;
end $$;

create trigger proteger_perfil before update on perfiles
  for each row execute function proteger_perfil();

-- ---------------------------------------------------------------------
-- 5. Máquina de estados (las reglas viven aquí, no en el navegador)
-- ---------------------------------------------------------------------

-- Cambia la fase de una solicitud si quien llama tiene permiso para ese cambio.
--   Admin: cualquier cambio (denegar o cancelar requiere motivo).
--   Cliente: cancelar en en_espera, por_cotizar o por_confirmar (antes de pagar).
--   Profesionista: por_cotizar → denegada, confirmado → en_curso, en_curso → completado.
--   por_confirmar → confirmado: solo el sistema, con confirmar_pago() (webhook de Stripe).
create or replace function cambiar_estado(p_folio text, p_nuevo estado_solicitud, p_motivo text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s solicitudes;
  yo perfiles;
  permitido boolean := false;
begin
  select * into s from solicitudes where folio = p_folio for update;
  if not found then raise exception 'Solicitud no encontrada'; end if;

  select * into yo from perfiles where id = auth.uid();
  if yo.id is null or yo.estado = 'suspendida' then raise exception 'Sin permiso'; end if;

  if yo.rol = 'admin' then
    permitido := true;
    if p_nuevo in ('denegada', 'cancelada') and coalesce(trim(p_motivo), '') = '' then
      raise exception 'Para denegar o cancelar se necesita un motivo';
    end if;
  elsif yo.rol = 'cliente' and s.cliente_id = yo.id then
    permitido := p_nuevo = 'cancelada' and s.estado in ('en_espera', 'por_cotizar', 'por_confirmar');
  elsif yo.rol = 'profesionista' and s.profesionista_id = yo.id then
    permitido := (s.estado = 'por_cotizar' and p_nuevo = 'denegada')
              or (s.estado = 'confirmado' and p_nuevo = 'en_curso')
              or (s.estado = 'en_curso' and p_nuevo = 'completado');
  end if;

  if not permitido then
    raise exception 'Cambio de % a % no permitido', s.estado, p_nuevo;
  end if;

  update solicitudes set
    estado = p_nuevo,
    motivo = coalesce(nullif(trim(p_motivo), ''), motivo),
    llegada = case when p_nuevo = 'en_curso' and llegada is null then now() else llegada end
  where id = s.id;

  insert into historial_estados (solicitud_id, estado_anterior, estado_nuevo, usuario_id, motivo)
  values (s.id, s.estado, p_nuevo, yo.id, nullif(trim(p_motivo), ''));
end $$;

-- El profesionista envía (o reenvía) su cotización: la solicitud pasa a por_confirmar.
create or replace function enviar_cotizacion(p_folio text, p_conceptos jsonb, p_notas text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s solicitudes;
  v_cot bigint;
begin
  select * into s from solicitudes where folio = p_folio for update;
  if not found or s.profesionista_id <> auth.uid() then raise exception 'Sin permiso'; end if;
  if s.estado not in ('por_cotizar', 'por_confirmar') then raise exception 'La solicitud no se puede cotizar en la fase %', s.estado; end if;
  if jsonb_array_length(p_conceptos) = 0 then raise exception 'La cotización necesita al menos un concepto'; end if;

  insert into cotizaciones (solicitud_id, notas, enviada) values (s.id, p_notas, now())
  on conflict (solicitud_id) do update set notas = excluded.notas, enviada = now()
  returning id into v_cot;

  delete from cotizacion_conceptos where cotizacion_id = v_cot;
  insert into cotizacion_conceptos (cotizacion_id, concepto, cantidad, precio)
  select v_cot, c.concepto, c.cantidad, c.precio
  from jsonb_to_recordset(p_conceptos) as c (concepto text, cantidad integer, precio numeric);

  if s.estado = 'por_cotizar' then
    update solicitudes set estado = 'por_confirmar' where id = s.id;
    insert into historial_estados (solicitud_id, estado_anterior, estado_nuevo, usuario_id, motivo)
    values (s.id, 'por_cotizar', 'por_confirmar', auth.uid(), 'Cotización enviada');
  end if;
end $$;

-- Solo para el webhook de Stripe (llave de servicio): marca la solicitud como pagada.
create or replace function confirmar_pago(p_folio text)
returns void language plpgsql security definer set search_path = public as $$
declare
  s solicitudes;
begin
  if not es_sistema() then raise exception 'Solo el sistema puede confirmar pagos'; end if;
  select * into s from solicitudes where folio = p_folio for update;
  if not found or s.estado <> 'por_confirmar' then return; end if; -- si ya se confirmó, no hace nada
  update solicitudes set estado = 'confirmado' where id = s.id;
  insert into historial_estados (solicitud_id, estado_anterior, estado_nuevo, usuario_id, motivo)
  values (s.id, 'por_confirmar', 'confirmado', null, 'Pago confirmado por Stripe');
end $$;

-- El cliente califica un servicio completado (una sola vez).
create or replace function calificar_servicio(
  p_folio text, p_estrellas smallint, p_puntual boolean, p_trabajo_limpio boolean, p_precio_claro boolean, p_comentario text
) returns void language plpgsql security definer set search_path = public as $$
declare
  s solicitudes;
begin
  select * into s from solicitudes where folio = p_folio;
  if not found or s.cliente_id <> auth.uid() then raise exception 'Sin permiso'; end if;
  if s.estado <> 'completado' then raise exception 'Solo se califican servicios completados'; end if;
  insert into calificaciones (solicitud_id, estrellas, puntual, trabajo_limpio, precio_claro, comentario)
  values (s.id, p_estrellas, p_puntual, p_trabajo_limpio, p_precio_claro, nullif(trim(p_comentario), ''));
end $$;

revoke execute on function confirmar_pago(text) from public, anon, authenticated;
grant execute on function confirmar_pago(text) to service_role;

-- ---------------------------------------------------------------------
-- 6. Vista para la búsqueda: profesionistas con su reputación
-- Índice de confiabilidad = 70 % calificación (estrellas ÷ 5 × 100)
--                         + 30 % servicios completados sin cancelar
-- ---------------------------------------------------------------------
create or replace view v_profesionistas as
select
  p.id, p.nombre, p.zona, p.estado, p.foto, p.alta,
  pr.oficio, o.titulo, pr.experiencia, pr.descripcion,
  coalesce(round(avg(c.estrellas)::numeric, 1), 0) as calificacion,
  count(c.id) as resenas,
  count(s.id) filter (where s.estado = 'completado') as servicios,
  round(
    0.7 * coalesce(avg(c.estrellas) / 5 * 100, 0)
    + 0.3 * coalesce(
      100.0 * count(s.id) filter (where s.estado = 'completado')
      / nullif(count(s.id) filter (where s.estado in ('completado', 'cancelada')), 0),
      100)
  ) as confianza
from perfiles p
join profesionistas pr on pr.id = p.id
join oficios o on o.nombre = pr.oficio
left join solicitudes s on s.profesionista_id = p.id
left join calificaciones c on c.solicitud_id = s.id
-- La vista corre con permisos de su dueño (para contar todo), así que filtra a mano:
where p.estado = 'aprobada' or p.id = auth.uid() or es_admin()
group by p.id, pr.id, o.nombre;

-- ---------------------------------------------------------------------
-- 7. Seguridad por filas (RLS)
-- ---------------------------------------------------------------------
alter table oficios enable row level security;
alter table perfiles enable row level security;
alter table profesionistas enable row level security;
alter table direcciones enable row level security;
alter table documentos enable row level security;
alter table solicitudes enable row level security;
alter table solicitud_fotos enable row level security;
alter table cotizaciones enable row level security;
alter table cotizacion_conceptos enable row level security;
alter table historial_estados enable row level security;
alter table avances enable row level security;
alter table evidencias enable row level security;
alter table calificaciones enable row level security;
alter table pagos enable row level security;

create policy oficios_lectura on oficios for select using (true);

-- Perfiles: el propio, los profesionistas aprobados, las contrapartes de mis solicitudes y, para el admin, todos
create policy perfiles_lectura on perfiles for select using (
  id = auth.uid() or es_admin()
  or (rol = 'profesionista' and estado = 'aprobada')
  or exists (select 1 from solicitudes s where (s.cliente_id = perfiles.id and s.profesionista_id = auth.uid())
                                         or (s.profesionista_id = perfiles.id and s.cliente_id = auth.uid()))
);
create policy perfiles_editar_propio on perfiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy admin_actualiza_perfiles on perfiles for update using (es_admin());
create policy admin_borra_perfiles on perfiles for delete using (es_admin());

create policy profesionistas_lectura on profesionistas for select using (true);
create policy profesionistas_editar_propio on profesionistas for update using (id = auth.uid() or es_admin());
create policy profesionistas_alta on profesionistas for insert with check (id = auth.uid() or es_admin());

create policy direcciones_propias on direcciones for all using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
create policy direcciones_admin on direcciones for select using (es_admin());

-- Documentos (INE): solo el dueño y los admins
create policy documentos_lectura on documentos for select using (perfil_id = auth.uid() or es_admin());
create policy documentos_alta on documentos for insert with check (perfil_id = auth.uid());
create policy documentos_borrar on documentos for delete using (es_admin());

-- Solicitudes: los cambios de fase solo con las funciones de arriba
create policy solicitudes_lectura on solicitudes for select using (auth.uid() in (cliente_id, profesionista_id) or es_admin());
create policy solicitudes_alta on solicitudes for insert with check (
  cliente_id = auth.uid() and estado = 'en_espera'
  and exists (select 1 from perfiles where id = auth.uid() and rol = 'cliente' and estado = 'activa')
  and exists (select 1 from perfiles where id = profesionista_id and rol = 'profesionista' and estado = 'aprobada')
);
create policy solicitudes_admin_borra on solicitudes for delete using (es_admin());

create policy fotos_lectura on solicitud_fotos for select using (puede_ver_solicitud(solicitud_id));
create policy fotos_alta on solicitud_fotos for insert with check (
  exists (select 1 from solicitudes s where s.id = solicitud_id and s.cliente_id = auth.uid())
);

create policy cotizaciones_lectura on cotizaciones for select using (puede_ver_solicitud(solicitud_id));
create policy conceptos_lectura on cotizacion_conceptos for select using (
  exists (select 1 from cotizaciones c where c.id = cotizacion_id and puede_ver_solicitud(c.solicitud_id))
);
create policy historial_lectura on historial_estados for select using (puede_ver_solicitud(solicitud_id));

create policy avances_lectura on avances for select using (puede_ver_solicitud(solicitud_id));
create policy avances_alta on avances for insert with check (
  exists (select 1 from solicitudes s where s.id = solicitud_id and s.profesionista_id = auth.uid() and s.estado = 'en_curso')
);

create policy evidencias_lectura on evidencias for select using (puede_ver_solicitud(solicitud_id));
create policy evidencias_alta on evidencias for insert with check (
  exists (select 1 from solicitudes s where s.id = solicitud_id and s.profesionista_id = auth.uid() and s.estado = 'en_curso')
);

-- Las reseñas son públicas para usuarios con sesión
create policy calificaciones_lectura on calificaciones for select to authenticated using (true);

create policy pagos_lectura on pagos for select using (
  es_admin() or exists (select 1 from solicitudes s where s.folio = pagos.folio and s.cliente_id = auth.uid())
);

-- ---------------------------------------------------------------------
-- 8. Storage (archivos). Todos los buckets son PRIVADOS:
--    los archivos se abren con URLs firmadas (createSignedUrl).
--    Estructura de rutas: <id de solicitud o de usuario>/<archivo>
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('documentos', 'documentos', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png']),
  ('solicitudes', 'solicitudes', false, 10485760, array['image/jpeg', 'image/png']),
  ('evidencias', 'evidencias', false, 10485760, array['image/jpeg', 'image/png']),
  ('fotos-perfil', 'fotos-perfil', false, 5242880, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- INE y certificados: los sube el servidor al registrarse; los lee el dueño o un admin
create policy documentos_leer on storage.objects for select using (
  bucket_id = 'documentos' and ((storage.foldername(name))[1] = auth.uid()::text or es_admin())
);
create policy documentos_subir_propio on storage.objects for insert with check (
  bucket_id = 'documentos' and (storage.foldername(name))[1] = auth.uid()::text
);

-- Fotos del cliente en su solicitud
create policy solicitudes_leer on storage.objects for select using (
  bucket_id = 'solicitudes' and puede_ver_solicitud(((storage.foldername(name))[1])::uuid)
);
create policy solicitudes_subir on storage.objects for insert with check (
  bucket_id = 'solicitudes' and exists (
    select 1 from solicitudes s where s.id::text = (storage.foldername(name))[1] and s.cliente_id = auth.uid()
  )
);

-- Evidencias: las sube el profesionista asignado mientras el servicio está en curso
create policy evidencias_leer on storage.objects for select using (
  bucket_id = 'evidencias' and puede_ver_solicitud(((storage.foldername(name))[1])::uuid)
);
create policy evidencias_subir on storage.objects for insert with check (
  bucket_id = 'evidencias' and exists (
    select 1 from solicitudes s where s.id::text = (storage.foldername(name))[1]
      and s.profesionista_id = auth.uid() and s.estado = 'en_curso'
  )
);

-- Foto de perfil: cada quien en su carpeta; la ven todos los usuarios con sesión
create policy fotos_perfil_leer on storage.objects for select to authenticated using (bucket_id = 'fotos-perfil');
create policy fotos_perfil_subir on storage.objects for insert with check (
  bucket_id = 'fotos-perfil' and (storage.foldername(name))[1] = auth.uid()::text
);

-- ---------------------------------------------------------------------
-- 9. Primer administrador
-- Regístrate normal en /registro y luego corre esto con tu correo:
--   update perfiles set rol = 'admin', estado = 'activa'
--   where id = (select id from auth.users where email = 'TU_CORREO');
-- ---------------------------------------------------------------------
