# QuickWork

Plataforma para contratar servicios a domicilio (plomería, electricidad, pintura, carpintería, albañilería).
Tiene tres tipos de cuenta: **cliente**, **profesionista** y **administrador**.

- **Frontend:** Astro 7 con islas de React 19 (solo donde hay interacción).
- **Backend:** Supabase (Auth, base de datos PostgreSQL con RLS y Storage).
- **Pagos:** Stripe Checkout en **modo de prueba** (no se cobra dinero real).
- **Diseño:** sigue la maqueta de Figma de QuickWork, versión de escritorio (1440 px).

---

## 1. Correrlo en tu computadora (modo demo)

Necesitas Node 22.23 o más reciente.

```bash
npm install
cp .env.example .env     # déjalo vacío para el modo demo
npm run dev              # abre http://localhost:4321
```

Sin llaves en el `.env`, el sitio corre en **modo demo**: usa los datos de ejemplo de la maqueta
y en `/login` aparecen botones para entrar como cliente, profesionista o administrador.
Los botones de acción (aceptar, cotizar, pagar…) responden con un aviso, pero no guardan nada.

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila para producción en `dist/` |
| `npm start` | Corre lo compilado (`node dist/server/entry.mjs`) |
| `npm run check` | Revisa tipos y errores en todo el proyecto |

---

## 2. Rutas

| Ruta | Pantalla | Rol |
|---|---|---|
| `/` | Bienvenida | Público |
| `/acceso` | Elegir: iniciar sesión o registrarse | Público |
| `/login` | Login único para los 3 roles | Público |
| `/registro` | Registro de cliente | Público |
| `/registro/profesionista` | Registro con INE y certificados | Público |
| `/registro/enviado` | Registro en revisión | Público |
| `/cliente` | Inicio | Cliente |
| `/cliente/buscar` | Buscar profesionistas (oficio, zona, calificación) | Cliente |
| `/cliente/solicitar?pro=ID` | Solicitar servicio | Cliente |
| `/cliente/solicitudes` | Mis solicitudes y cotizaciones (aceptar = pagar) | Cliente |
| `/cliente/pago/exito`, `/cliente/pago/cancelado` | Regreso de Stripe | Cliente |
| `/cliente/seguimiento` | Seguimiento del servicio | Cliente |
| `/cliente/historial` | Historial y calificación | Cliente |
| `/cliente/perfil` | Mi perfil | Cliente |
| `/profesionista` | Inicio | Profesionista |
| `/profesionista/solicitudes` | Solicitudes recibidas | Profesionista |
| `/profesionista/cotizar?folio=` | Cotización (editor con totales en vivo) | Profesionista |
| `/profesionista/llegada` | Notificar llegada | Profesionista |
| `/profesionista/evidencia` | Evidencia del trabajo | Profesionista |
| `/profesionista/reputacion` | Índice de confiabilidad y reseñas | Profesionista |
| `/profesionista/perfil` | Gestionar perfil | Profesionista |
| `/admin` | Resumen | Admin |
| `/admin/solicitudes` | Solicitudes (filtros por fase, aceptar, denegar, borrar) | Admin |
| `/admin/solicitudes/QW-2048` | Detalle, cambiar fase con motivo, historial | Admin |
| `/admin/cuentas` | Cuentas (crear, editar, borrar con confirmación) | Admin |
| `/admin/cuentas/nueva`, `/admin/cuentas/ID` | Crear / editar cuenta | Admin |
| `/admin/validaciones` | Revisar INE y certificados, aprobar o rechazar | Admin |
| `/admin/estados` | Guía de estados | Admin |

`src/middleware.ts` protege `/cliente`, `/profesionista` y `/admin`: sin sesión manda a `/login`,
y si el rol no coincide manda a cada quien a su panel.

---

## 3. Estados de una solicitud

```
en_espera → por_cotizar → por_confirmar → confirmado → en_curso → completado
   (cliente)   (admin acepta)  (pro cotiza)   (pago Stripe)  (llegada)   (evidencia)
Cierres: denegada (admin o profesionista, con motivo) · cancelada (cliente antes de pagar, o admin)
```

Las reglas viven en la base de datos (`cambiar_estado()` en `supabase/schema.sql`), no en el navegador:
cada rol solo puede hacer los cambios que le tocan, y cada cambio queda en `historial_estados`.
El paso a **confirmado** solo lo hace el webhook de Stripe con `confirmar_pago()`.

**Índice de confiabilidad (0–100)** = 70 % calificación (estrellas ÷ 5 × 100) + 30 % servicios completados sin cancelar.
Se calcula en la vista `v_profesionistas`.

---

## 4. Conectar Supabase

1. Crea un proyecto en supabase.com.
2. En **SQL Editor**, pega y corre `supabase/schema.sql`. Crea las tablas, funciones, permisos (RLS) y los buckets de Storage.
3. En **Project Settings → API** copia la URL, la llave `anon` y la `service_role` al `.env`.
4. Para pruebas, en **Authentication → Providers → Email** puedes desactivar "Confirm email".
5. Regístrate en `/registro` y conviértete en admin desde el SQL Editor:
   ```sql
   update perfiles set rol = 'admin', estado = 'activa'
   where id = (select id from auth.users where email = 'TU_CORREO');
   ```

Con Supabase configurado:

- **Ya funcionan con datos reales:** login, registro (cliente y profesionista con documentos), cerrar sesión,
  y todas las acciones (`src/pages/api/*`): crear solicitud, cambiar fase, cotizar, pagar, evidencia, calificar,
  guardar perfil, crear/editar/borrar cuentas, aprobar/rechazar profesionistas.
- **Falta conectar las lecturas:** las páginas leen de `src/lib/datos.ts`, que hoy devuelve los datos de ejemplo.
  Cada función trae comentada su consulta de Supabase (`// Supabase: ...`). Al reemplazarlas, las páginas no cambian.

Seguridad incluida en el esquema:

- Nadie puede registrarse como admin: ese rol solo se asigna con `app_metadata` (llave de servicio) o desde el SQL Editor.
- Un usuario no puede cambiarse su rol ni su estado (trigger `proteger_perfil`).
- La INE y los certificados van en un bucket **privado**; solo los ven el dueño y los admins.
- Cada quien ve solo sus solicitudes; un cliente no puede saltarse fases ni marcar pagos.

---

## 5. Conectar Stripe (modo prueba)

1. Crea una cuenta en stripe.com y deja activo **Test mode**.
2. Copia la llave secreta de prueba (`sk_test_...`) a `STRIPE_SECRET_KEY`. El código rechaza llaves reales (`sk_live_`).
3. Instala la CLI de Stripe y reenvía los eventos a tu sitio:
   ```bash
   stripe listen --forward-to localhost:4321/api/stripe/webhook
   ```
   Copia el `whsec_...` que muestra a `STRIPE_WEBHOOK_SECRET`.
4. Paga una cotización con la tarjeta de prueba **4242 4242 4242 4242**, cualquier fecha futura y cualquier CVC.

Flujo: `/api/checkout` calcula el total en el servidor (subtotal + IVA 16 %) y crea la sesión de Stripe →
el cliente paga → Stripe llama a `/api/stripe/webhook` → se guarda el pago y la solicitud pasa a **confirmado**.

> Es una demo de pasarela: el dinero llegaría a la cuenta de QuickWork, no al profesionista.
> Para repartir pagos entre profesionistas se necesitaría Stripe Connect.

---

## 6. Estructura

```
src/
  pages/            una página por pantalla + api/ (endpoints del servidor)
  layouts/          Base, AuthLayout (acceso) y PanelLayout (menú + barra superior)
  components/       piezas de las pantallas; react/ = islas interactivas
  lib/              tipos, estados, formato, datos, auth, supabase, stripe
  data/ejemplo.ts   datos de ejemplo de la maqueta
  styles/global.css colores, botones, etiquetas, formularios y tablas
supabase/schema.sql base de datos completa
public/img/         fotos tomadas de la maqueta (reemplazar por las originales)
```

Islas de React: `SubirFotos` (vista previa y validación de tamaño), `CotizacionEditor` (conceptos y totales en vivo)
y `CalificacionForm` (estrellas y aspectos). Todo lo demás es HTML del servidor, así que carga rápido.

---

## 7. Decisiones de diseño

- Un solo login para los tres roles.
- Sin campana de notificaciones: los pendientes salen como contador en el menú lateral.
- "Olvidé mi contraseña" lleva a soporte; el admin la restablece desde Editar cuenta (no se envían correos).
- Búsqueda: oficio, zona y calificación mínima. Se quitaron distancia y disponibilidad (necesitan geolocalización y agenda).
- Se quitó "Ver perfil completo" en esta versión.
- Solo escritorio por ahora; la versión móvil queda para después.

---

## 8. Lo que falta y lo que se probó

**Falta:** conectar las lecturas de `datos.ts` a Supabase, pantalla para que el profesionista publique avances
del servicio (la tabla `avances` ya existe), mostrar fotos reales de Storage con URLs firmadas,
borrar los archivos de Storage cuando se borra una solicitud, versión móvil y envío de correos.

**Probado:** `npm run build` y `npm run check` sin errores; todas las rutas en modo demo;
el esquema SQL, la máquina de estados y las políticas RLS en PostgreSQL (PGlite) con usuarios simulados.
**No probado:** contra un proyecto real de Supabase ni con llaves reales de Stripe.
