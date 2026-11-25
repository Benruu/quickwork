-- QuickWork · Datos de ejemplo. Correr DESPUÉS de schema.sql.
-- Todas las cuentas de ejemplo usan la contraseña: QuickWork2026
do $$
begin
if exists (select 1 from perfiles where correo = 'mariana.lopez@correo.mx') then raise notice 'Ya estaban cargados'; return; end if;
-- Cuentas: (correo, rol, nombre, teléfono, zona, estado, días desde el alta, oficio, experiencia, descripción, lema, foto, motivo de rechazo)
create temp table _u as select * from (values
  ('mariana.lopez@correo.mx', 'cliente', 'Mariana López', '55 6318 2047', 'Del Valle, CDMX', 'activa', -110, null, 0, '', null, null, null),
  ('jorge.castillo@correo.mx', 'cliente', 'Jorge Castillo', '55 4410 2290', 'Narvarte, CDMX', 'activa', -65, null, 0, '', null, null, null),
  ('ana.flores@correo.mx', 'cliente', 'Ana Flores', '55 2190 4471', 'Portales, CDMX', 'activa', -74, null, 0, '', null, null, null),
  ('sofia.navarro@correo.mx', 'cliente', 'Sofía Navarro', '55 8812 0934', 'Coyoacán, CDMX', 'activa', -57, null, 0, '', null, null, null),
  ('luis.herrera@correo.mx', 'cliente', 'Luis Herrera', '55 3301 7765', 'Del Valle, CDMX', 'activa', -97, null, 0, '', null, null, null),
  ('carlos.mendoza@correo.mx', 'cliente', 'Carlos Mendoza', '55 7123 4410', 'Narvarte, CDMX', 'activa', -54, null, 0, '', null, null, null),
  ('lucia.hernandez@correo.mx', 'cliente', 'Lucía Hernández', '55 6634 2208', 'Portales, CDMX', 'activa', -52, null, 0, '', null, null, null),
  ('daniel.vega@correo.mx', 'cliente', 'Daniel Vega', '55 9021 3387', 'Coyoacán, CDMX', 'suspendida', -80, null, 0, '', null, null, null),
  ('daniela.ruiz@correo.mx', 'cliente', 'Daniela Ruiz', '55 4455 1290', 'Benito Juárez, CDMX', 'activa', -120, null, 0, '', null, null, null),
  ('roberto.garcia@correo.mx', 'cliente', 'Roberto García', '55 2876 5501', 'Del Valle, CDMX', 'activa', -118, null, 0, '', null, null, null),
  ('sofia.vargas@correo.mx', 'cliente', 'Sofía Vargas', '55 3390 1844', 'Narvarte, CDMX', 'activa', -115, null, 0, '', null, null, null),
  ('alejandro.ramirez@correo.mx', 'profesionista', 'Alejandro Ramírez', '55 4821 9034', 'Benito Juárez, CDMX', 'aprobada', -310, 'Plomería', 8, 'Especialista en plomería residencial con más de 8 años de experiencia. Reparo fugas, instalo grifería y doy mantenimiento a tinacos y cisternas.', 'Fugas y grifería', '/img/pro-alejandro.jpg', null),
  ('miguel.hernandez@correo.mx', 'profesionista', 'Miguel Hernández', '55 5120 8876', 'Narvarte, CDMX', 'aprobada', -290, 'Plomería', 11, 'Plomería general, drenajes y calentadores.', 'Plomería general', '/img/pro-miguel.jpg', null),
  ('patricia.torres@correo.mx', 'profesionista', 'Patricia Torres', '55 6012 3349', 'Portales, CDMX', 'aprobada', -245, 'Plomería', 6, 'Instalaciones hidráulicas y reparación de fugas.', 'Instalaciones y fugas', '/img/pro-patricia.jpg', null),
  ('ricardo.santos@correo.mx', 'profesionista', 'Ricardo Santos', '55 7788 1023', 'Del Valle, CDMX', 'aprobada', -268, 'Electricidad', 9, 'Instalaciones eléctricas residenciales, contactos y luminarias.', 'Instalaciones eléctricas', null, null),
  ('jose.martinez@correo.mx', 'profesionista', 'José Martínez', '55 8834 5510', 'Coyoacán, CDMX', 'aprobada', -225, 'Carpintería', 12, 'Puertas, muebles y ajustes de madera.', 'Puertas y muebles', null, null),
  ('laura.mendez@correo.mx', 'profesionista', 'Laura Méndez', '55 9901 2267', 'Narvarte, CDMX', 'aprobada', -199, 'Pintura', 7, 'Pintura de interiores y exteriores.', 'Interiores y exteriores', null, null),
  ('fernando.ruiz@correo.mx', 'profesionista', 'Fernando Ruiz', '55 4012 7789', 'Benito Juárez, CDMX', 'aprobada', -180, 'Albañilería', 15, 'Resanes, aplanados y pequeñas remodelaciones.', 'Resanes y remodelaciones', null, null),
  ('hector.salgado@correo.mx', 'profesionista', 'Héctor Salgado', '55 2345 6789', 'Coyoacán, CDMX', 'pendiente', 0, 'Albañilería', 8, 'Resanes, aplanados, colocación de piso y pequeñas remodelaciones de baño y cocina.', null, null, null),
  ('rosa.delgado@correo.mx', 'profesionista', 'Rosa Delgado', '55 3456 7812', 'Portales, CDMX', 'pendiente', -1, 'Electricidad', 5, 'Contactos, apagadores y centros de carga.', null, null, null),
  ('ivan.morales@correo.mx', 'profesionista', 'Iván Morales', '55 5678 9012', 'Narvarte, CDMX', 'pendiente', -2, 'Pintura', 4, 'Pintura de interiores.', null, null, null),
  ('karla.mora@correo.mx', 'profesionista', 'Karla Mora', '55 6789 0123', 'Coyoacán, CDMX', 'rechazada', -8, 'Pintura', 2, '', null, null, 'La foto de la INE está borrosa. Súbela de nuevo.'),
  ('andrea.ortiz@quickwork.mx', 'admin', 'Andrea Ortiz', '55 1000 2000', 'CDMX', 'activa', -330, null, 0, '', null, null, null)
) u(correo, rol, nombre, tel, zona, estado, alta, oficio, exp, descr, lema, foto, motivo);
perform _crear_usuario_auth(u.correo, 'QuickWork2026', jsonb_build_object('rol', u.rol), jsonb_build_object('rol', u.rol, 'nombre', u.nombre, 'telefono', u.tel, 'zona', u.zona, 'oficio', u.oficio)) from _u u;
update perfiles p set estado = u.estado::estado_cuenta, alta = now() + u.alta::float8 * interval '1 day', foto = u.foto, motivo_rechazo = u.motivo,
  preferencias = case when u.rol <> 'admin' then '{"servicios": true, "cotizaciones": true}'::jsonb else '{}'::jsonb end
from _u u where p.correo = u.correo;
update profesionistas pr set experiencia = u.exp, descripcion = u.descr, lema = u.lema
from perfiles p, _u u where pr.id = p.id and p.correo = u.correo;
insert into direcciones (perfil_id, etiqueta, calle, colonia, alcaldia, cp, indicaciones, predeterminada) select id, 'Casa', 'Av. Universidad 1420, depto. 302', 'Del Valle', 'Benito Juárez', '03100', 'Departamento 302, timbre López.', true from perfiles where correo = 'mariana.lopez@correo.mx';
-- Solicitudes: fecha de visita = hoy + d días a la hora h (hora de CDMX)
insert into solicitudes (folio, cliente_id, profesionista_id, oficio, titulo, descripcion, direccion, fecha, estado, motivo, creada, llegada)
select v.folio, c.id, p.id, v.oficio, v.titulo, v.descr, v.dir, f.fecha, v.estado::estado_solicitud, v.motivo, now() + v.cre::float8 * interval '1 day',
  case when v.estado = 'en_curso' then now() - interval '45 minutes' when v.estado = 'completado' then f.fecha - interval '5 minutes' end
from (values
  ('QW-2060', 'jorge.castillo', 'ricardo.santos', 'Electricidad', 'Instalación de contacto', 'Necesito un contacto nuevo en la cocina para el refrigerador.', 'Calle Uxmal 815, Narvarte, CDMX', 2, 10, 'en_espera', -0.05, null),
  ('QW-2059', 'ana.flores', 'alejandro.ramirez', 'Plomería', 'Fuga en tinaco', 'El tinaco tira agua por el flotador.', 'Eje 7 Sur 320, Portales, CDMX', 1, 16, 'en_espera', -0.1, null),
  ('QW-2058', 'sofia.navarro', 'fernando.ruiz', 'Albañilería', 'Resane de muro', 'Grietas en la pared de la sala.', 'Av. Universidad 2010, Coyoacán, CDMX', 3, 9, 'en_espera', -0.3, null),
  ('QW-2057', 'mariana.lopez', 'laura.mendez', 'Pintura', 'Pintura de recámara', 'Pintar una recámara de 3 × 4 m, color blanco.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', 3, 9, 'en_espera', -0.6, null),
  ('QW-2056', 'mariana.lopez', 'ricardo.santos', 'Electricidad', 'Revisión de contactos eléctricos', 'Dos contactos de la sala no funcionan.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', 1, 10, 'por_confirmar', -2, null),
  ('QW-2050', 'lucia.hernandez', 'alejandro.ramirez', 'Plomería', 'Mantenimiento de cisterna', 'Solicito limpieza y revisión de la válvula de llenado de una cisterna residencial.', 'Calle Odesa 95, Portales, CDMX', 2, 9, 'por_cotizar', -1, null),
  ('QW-2049', 'carlos.mendoza', 'alejandro.ramirez', 'Plomería', 'Instalación de mezcladora', 'Quiero instalar una mezcladora nueva en la cocina. Ya cuento con la pieza.', 'Calle Pitágoras 640, Narvarte, CDMX', 1, 10, 'por_cotizar', -1.2, null),
  ('QW-2048', 'mariana.lopez', 'alejandro.ramirez', 'Plomería', 'Reparación de fuga en lavabo', 'Hay una fuga debajo del lavabo del baño. Necesito revisar el sifón y las conexiones.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', 1, 16, 'por_confirmar', -1.5, null),
  ('QW-2047', 'luis.herrera', 'alejandro.ramirez', 'Plomería', 'Cambio de llave de paso', 'La llave de paso del baño gotea y ya no cierra bien.', 'Av. Coyoacán 1100, Del Valle, CDMX', 0, 18, 'confirmado', -3, null),
  ('QW-2046', 'mariana.lopez', 'alejandro.ramirez', 'Plomería', 'Fuga en lavabo de cocina', 'Gotea la conexión del lavabo de la cocina cuando se abre la llave.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', 0, 9, 'en_curso', -4, null),
  ('QW-2045', 'jorge.castillo', 'alejandro.ramirez', 'Plomería', 'Fuga en tinaco', 'Solicitud duplicada.', 'Calle Uxmal 815, Narvarte, CDMX', 1, 16, 'denegada', -3, 'Solicitud duplicada'),
  ('QW-2044', 'mariana.lopez', 'alejandro.ramirez', 'Plomería', 'Destape de lavabo del baño', 'El lavabo del baño se tapa y tarda en vaciarse.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', -5, 16, 'completado', -9, null),
  ('QW-2041', 'luis.herrera', 'ricardo.santos', 'Electricidad', 'Revisión de cableado', 'Se bota la pastilla al prender el horno.', 'Av. Coyoacán 1100, Del Valle, CDMX', 1, 9, 'confirmado', -5, null),
  ('QW-2039', 'ana.flores', 'miguel.hernandez', 'Plomería', 'Destape de drenaje', 'El drenaje del patio está tapado.', 'Eje 7 Sur 320, Portales, CDMX', 0, 9, 'en_curso', -6, null),
  ('QW-2030', 'daniel.vega', 'jose.martinez', 'Carpintería', 'Cambio de chapa', 'La chapa de la puerta principal se atora.', 'Calle Malintzin 44, Coyoacán, CDMX', -8, 12, 'cancelada', -11, 'El cliente lo resolvió por su cuenta'),
  ('QW-1990', 'daniela.ruiz', 'alejandro.ramirez', 'Plomería', 'Reparación de tubería', 'Fuga en la tubería del patio de servicio.', 'Calle Pestalozzi 812, Benito Juárez, CDMX', -20, 10, 'completado', -24, null),
  ('QW-1985', 'roberto.garcia', 'alejandro.ramirez', 'Plomería', 'Instalación de calentador', 'Instalar un calentador de paso nuevo.', 'Calle Adolfo Prieto 1520, Del Valle, CDMX', -24, 11, 'completado', -28, null),
  ('QW-1975', 'sofia.vargas', 'alejandro.ramirez', 'Plomería', 'Cambio de mezcladora', 'Cambiar la mezcladora del baño.', 'Calle Concepción Béistegui 1802, Narvarte, CDMX', -27, 13, 'completado', -31, null),
  ('QW-1960', 'jorge.castillo', 'alejandro.ramirez', 'Plomería', 'Revisión de presión de agua', 'Poca presión en la regadera.', 'Calle Uxmal 815, Narvarte, CDMX', -35, 10, 'completado', -38, null),
  ('QW-1982', 'mariana.lopez', 'ricardo.santos', 'Electricidad', 'Instalación de luminaria', 'Instalar lámpara de techo en la sala.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', -60, 11, 'completado', -64, null),
  ('QW-1920', 'mariana.lopez', 'jose.martinez', 'Carpintería', 'Ajuste de puerta de madera', 'La puerta de la recámara roza con el piso.', 'Av. Universidad 1420, depto. 302, Del Valle, CDMX', -72, 10, 'completado', -75, null),
  ('QW-1970', 'sofia.navarro', 'miguel.hernandez', 'Plomería', 'Cambio de calentador', 'Cambiar calentador de depósito.', 'Av. Universidad 2010, Coyoacán, CDMX', -30, 10, 'completado', -33, null),
  ('QW-1965', 'carlos.mendoza', 'patricia.torres', 'Plomería', 'Fuga en regadera', 'La regadera gotea todo el día.', 'Calle Pitágoras 640, Narvarte, CDMX', -26, 12, 'completado', -29, null),
  ('QW-1950', 'lucia.hernandez', 'laura.mendez', 'Pintura', 'Pintura de sala', 'Pintar sala y comedor.', 'Calle Odesa 95, Portales, CDMX', -40, 9, 'completado', -44, null),
  ('QW-1940', 'luis.herrera', 'fernando.ruiz', 'Albañilería', 'Resane de baño', 'Resanar humedad en el baño.', 'Av. Coyoacán 1100, Del Valle, CDMX', -45, 9, 'completado', -49, null)
) v(folio, cli, pro, oficio, titulo, descr, dir, d, h, estado, cre, motivo)
join perfiles c on c.correo like v.cli || '@%'
join perfiles p on p.correo like v.pro || '@%'
cross join lateral (select (date_trunc('day', now() at time zone 'America/Mexico_City') + v.d * interval '1 day' + v.h * interval '1 hour') at time zone 'America/Mexico_City' as fecha) f;
-- Historial: cada solicitud recorre las fases hasta la actual
insert into historial_estados (solicitud_id, estado_anterior, estado_nuevo, usuario_id, motivo, fecha)
select s.id, case when x.n > 1 then a.pasos[x.n - 1]::estado_solicitud end, x.paso::estado_solicitud,
  case when x.paso in ('en_espera', 'confirmado', 'cancelada') then s.cliente_id
       when x.paso in ('por_cotizar', 'denegada') then (select id from perfiles where rol = 'admin' limit 1)
       else s.profesionista_id end,
  case x.paso when 'por_cotizar' then 'Solicitud aceptada' when 'por_confirmar' then 'Cotización enviada'
    when 'confirmado' then 'Pago confirmado (simulado)' when 'en_curso' then 'Llegada al domicilio'
    when 'completado' then 'Evidencia enviada' when 'denegada' then s.motivo when 'cancelada' then s.motivo end,
  case when x.paso = 'en_curso' then s.llegada
       when x.paso = 'completado' then s.llegada + interval '75 minutes'
       else s.creada + (x.n - 1) * least(interval '10 hours', (now() - s.creada) / 6) end
from solicitudes s
cross join lateral (
  select case when s.estado in ('denegada', 'cancelada') then array['en_espera', s.estado::text]
    else (array['en_espera','por_cotizar','por_confirmar','confirmado','en_curso','completado'])[1:array_position(array['en_espera','por_cotizar','por_confirmar','confirmado','en_curso','completado'], s.estado::text)] end as pasos
) a
cross join lateral unnest(a.pasos) with ordinality as x(paso, n);
-- Cotizaciones y sus conceptos
create temp table _c as select * from (values
  ('QW-2056', null, '[{"concepto": "Revisión de instalación", "cantidad": 1, "precio": 300}, {"concepto": "Cambio de contactos", "cantidad": 2, "precio": 180}]'),
  ('QW-2048', 'Incluye reemplazo del sifón y prueba de hermeticidad. Cualquier trabajo adicional se cotizará por separado.', '[{"concepto": "Diagnóstico de fuga", "cantidad": 1, "precio": 350}, {"concepto": "Mano de obra y reparación", "cantidad": 1, "precio": 450}, {"concepto": "Sifón, sellador y conexiones", "cantidad": 1, "precio": 400}]'),
  ('QW-2047', null, '[{"concepto": "Llave de paso de 1/2\"", "cantidad": 1, "precio": 280}, {"concepto": "Mano de obra", "cantidad": 1, "precio": 350}]'),
  ('QW-2046', null, '[{"concepto": "Diagnóstico de fuga", "cantidad": 1, "precio": 300}, {"concepto": "Cambio de conexiones", "cantidad": 1, "precio": 420}]'),
  ('QW-2044', 'Incluye reemplazo del sifón y prueba de hermeticidad. Cualquier trabajo adicional se cotizará por separado.', '[{"concepto": "Diagnóstico de fuga", "cantidad": 1, "precio": 350}, {"concepto": "Mano de obra y reparación", "cantidad": 1, "precio": 450}, {"concepto": "Sifón, sellador y conexiones", "cantidad": 1, "precio": 400}]'),
  ('QW-2041', null, '[{"concepto": "Diagnóstico eléctrico", "cantidad": 1, "precio": 400}]'),
  ('QW-2039', null, '[{"concepto": "Destape con equipo", "cantidad": 1, "precio": 650}]'),
  ('QW-1990', null, '[{"concepto": "Reparación de tubería", "cantidad": 1, "precio": 900}]'),
  ('QW-1985', null, '[{"concepto": "Instalación de calentador", "cantidad": 1, "precio": 1200}, {"concepto": "Conexiones y material", "cantidad": 1, "precio": 450}]'),
  ('QW-1975', null, '[{"concepto": "Cambio de mezcladora", "cantidad": 1, "precio": 550}]'),
  ('QW-1960', null, '[{"concepto": "Revisión y ajuste", "cantidad": 1, "precio": 450}]'),
  ('QW-1982', null, '[{"concepto": "Instalación de luminaria", "cantidad": 1, "precio": 500}]'),
  ('QW-1920', null, '[{"concepto": "Ajuste y cepillado de puerta", "cantidad": 1, "precio": 600}]'),
  ('QW-1970', null, '[{"concepto": "Instalación", "cantidad": 1, "precio": 1100}]'),
  ('QW-1965', null, '[{"concepto": "Cambio de cartucho", "cantidad": 1, "precio": 480}]'),
  ('QW-1950', null, '[{"concepto": "Pintura de sala y comedor", "cantidad": 1, "precio": 3200}]'),
  ('QW-1940', null, '[{"concepto": "Resane y sellador", "cantidad": 1, "precio": 1500}]')
) v(folio, notas, conceptos);
insert into cotizaciones (solicitud_id, notas, enviada)
select s.id, v.notas, s.creada + interval '12 hours' from _c v join solicitudes s on s.folio = v.folio;
insert into cotizacion_conceptos (cotizacion_id, concepto, cantidad, precio)
select c.id, x.concepto, x.cantidad, x.precio
from _c v
join solicitudes s on s.folio = v.folio join cotizaciones c on c.solicitud_id = s.id
cross join lateral jsonb_to_recordset(v.conceptos::jsonb) x(concepto text, cantidad int, precio numeric);
-- Pagos (simulados) de las solicitudes ya pagadas
insert into pagos (folio, stripe_session_id, monto, estado, creado)
select s.folio, 'simulado-' || gen_random_uuid(), round(sum(cc.cantidad * cc.precio) * 1.16, 2), 'pagado (simulado)', s.creada + interval '1 day'
from solicitudes s join cotizaciones c on c.solicitud_id = s.id join cotizacion_conceptos cc on cc.cotizacion_id = c.id
where s.estado in ('confirmado', 'en_curso', 'completado') group by s.folio, s.creada;
-- Calificaciones
insert into calificaciones (solicitud_id, estrellas, puntual, trabajo_limpio, precio_claro, comentario, creada)
select s.id, v.e, true, true, v.e = 5, v.com, s.fecha + interval '1 day'
from (values
  ('QW-1990', 5, 'Llegó a tiempo, explicó el problema y dejó todo funcionando. Muy profesional y cuidadoso.'),
  ('QW-1985', 5, 'La cotización fue clara desde el principio. Excelente instalación y buen trato.'),
  ('QW-1975', 5, 'Un trabajo limpio y bien hecho. Compartió fotos del resultado y resolvió todas mis dudas.'),
  ('QW-1960', 4, 'Resolvió el problema, aunque llegó 15 minutos tarde.'),
  ('QW-1982', 5, 'Muy limpio y rápido.'),
  ('QW-1920', 4, 'Buen trabajo.'),
  ('QW-1970', 5, 'Muy recomendable.'),
  ('QW-1965', 5, 'Excelente servicio.'),
  ('QW-1950', 5, 'Quedó perfecto.'),
  ('QW-1940', 4, 'Buen trabajo, tardó un poco más.')
) v(folio, e, com) join solicitudes s on s.folio = v.folio;
-- Servicio en curso (QW-2046): un avance y la foto de "antes". Servicio completado (QW-2044): evidencia completa.
insert into avances (solicitud_id, mensaje, avance, fin_estimado, fecha)
select id, 'Retiré la conexión dañada. Estoy instalando las conexiones nuevas y después haré la prueba de hermeticidad.', 60,
  (now() at time zone 'America/Mexico_City' + interval '1 hour')::time, now() - interval '15 minutes' from solicitudes where folio = 'QW-2046';
insert into evidencias (solicitud_id, tipo, ruta, descripcion, subida)
select id, 'antes', '/img/lavabo-antes.jpg', 'Estado inicial: fuga en la conexión del lavabo.', now() - interval '40 minutes' from solicitudes where folio = 'QW-2046'
union all select id, 'antes', '/img/lavabo-antes.jpg', 'Se destapó el lavabo, se reemplazó el sifón y se sellaron las conexiones. Se hizo una prueba de hermeticidad y quedó sin fugas.', fecha + interval '5 minutes' from solicitudes where folio = 'QW-2044'
union all select id, 'despues', '/img/lavabo-despues.jpg', 'Se destapó el lavabo, se reemplazó el sifón y se sellaron las conexiones. Se hizo una prueba de hermeticidad y quedó sin fugas.', fecha + interval '70 minutes' from solicitudes where folio = 'QW-2044';
end $$;
