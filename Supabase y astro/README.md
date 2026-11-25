# QuickWork

Plataforma para contratar servicios a domicilio (plomería, electricidad, pintura, carpintería, albañilería).
Tiene tres tipos de cuenta: **cliente**, **profesionista** y **administrador**.

- **Frontend:** Astro 7 con islas de React 19 (solo donde hay interacción).
- **Backend:** Supabase (Auth, base de datos PostgreSQL con RLS y Storage).
- **Pagos:** Stripe Checkout en **modo de prueba** (no se cobra dinero real).
- **Diseño:** sigue la maqueta de Figma de QuickWork, versión de escritorio (1440 px).

---

## 1. Correrlo en tu computadora

Necesitas Node 22.23 o más reciente.

```bash
npm install
npm run dev              # abre http://localhost:4321
```

El archivo `.env` ya trae la URL y la llave pública (publishable) del proyecto de Supabase.
En `/login` aparecen botones para entrar con las **cuentas de prueba** (contraseña `QuickWork2026`):

| Rol | Correo |
|---|---|
| Cliente | mariana.lopez@correo.mx |
| Profesionista | alejandro.ramirez@correo.mx |
| Administrador | andrea.ortiz@quickwork.mx |

Para ocultar esos botones en producción: `PUBLIC_CUENTAS_PRUEBA=no` en el `.env`.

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

## 4. Base de datos (Supabase)

El proyecto de Supabase ya está creado y cargado. Para montarlo desde cero en otro proyecto:

1. En **SQL Editor** corre `supabase/schema.sql`: tablas, funciones, permisos (RLS en todas las tablas) y buckets de Storage.
2. Corre `supabase/seed.sql`: cuentas y solicitudes de ejemplo (todas con contraseña `QuickWork2026`).
3. En **Project Settings → API** copia la URL y la llave `anon`/`publishable` al `.env`.

Cómo está armado:

- **Registro sin correos de confirmación:** la función `registrar_usuario()` crea la cuenta en Supabase Auth con la contraseña cifrada (bcrypt).
  No hace falta la llave `service_role` para nada, salvo el webhook de Stripe.
- **Cuentas del admin:** `admin_crear_cuenta()`, `admin_borrar_cuenta()` y `admin_cambiar_contrasena()` revisan que quien llama sea admin.
- **Lecturas:** `src/lib/datos.ts` (una función por consulta). Cada página hace `const d = datos(Astro.locals)`.
- **Fechas:** se guardan en UTC y se muestran en hora de la Ciudad de México (`local()` en `src/lib/formato.ts`).

Seguridad incluida en el esquema:

- Nadie puede registrarse como admin ni cambiarse su rol o su estado (trigger `proteger_perfil`).
- La INE y los certificados van en un bucket **privado**; solo los ven el dueño y los admins (URLs firmadas de 1 hora).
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

**Sin llave de Stripe (como está ahora):** el pago es **simulado**. "Aceptar y pagar" llama a `pagar_simulado()`,
que registra el pago y pasa la solicitud a **confirmado** sin cobrar nada (se controla con la tabla `ajustes`, clave `pago_simulado`).

Con Stripe: `/api/checkout` calcula el total en el servidor (subtotal + IVA 16 %) y crea la sesión de Stripe →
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

## 8. Lo que falta

Versión móvil, envío de correos y Stripe Connect para pagar a cada profesionista.
