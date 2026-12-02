# PUB RUBIO — Pedidos Online (Desde 1987)

PWA responsive para pedir de la carta de **Pub Rubio** y recoger en barra. Frontend en **Next.js** (desplegado en **Vercel**) y backend en **Nhost** (PostgreSQL + Hasura GraphQL + Auth + tiempo real).

## Funcionalidades

- **Carta completa (38 platos)** con alérgenos, filtro por alérgenos, búsqueda y personalización (quitar ingredientes, notas a cocina).
- **Cuenta obligatoria para pedir**: registro, inicio de sesión, *¿Has olvidado la contraseña?* (enlace por correo → `/reset-password`).
- **Aviso instantáneo al dueño**: pantalla completa parpadeando, sirena en bucle, vibración, notificación del sistema y título de la pestaña parpadeando hasta que se acepta. Llega por WebSocket (suscripción GraphQL) con sondeo de respaldo cada 20 s.
- **El cliente ve el estado de su pedido en directo** (en cocina → listo para recoger…).
- **Panel del dueño (`/admin`)**: facturación mensual + CSV, productos/stock/novedades, pedidos y cartel QR A4.
- **Español, inglés y portugués**, **modo claro/oscuro**, **accesibilidad** (texto grande, alto contraste, fuente dislexia, sin animaciones, teclado y lector de pantalla), **tour guiado** (botón arriba a la derecha) y **política de privacidad/cookies** (RGPD).

## Base de datos (Nhost)

| Tabla | Contenido |
|---|---|
| `products` | Carta: nº, categoría, nombre/descr. ES·EN·PT, ingredientes, alérgenos, precio, stock, novedad, orden |
| `orders` | Pedido: código `PR-0001`, usuario, nombre, teléfono, recogida, pago, notas, estado, total, nº artículos, visto por el dueño, fechas |
| `order_items` | Líneas: producto, nombre y precio **copiados por la BD**, cantidad, ingredientes quitados, notas |

Seguridad en la propia base de datos (`database/migrations/001_init.sql`, probada en `database/tests/`):
- El precio y el total los calcula PostgreSQL; el navegador no puede falsearlos.
- Los pedidos nacen siempre en `pending`, solo con usuario, máximo 5 cada 10 minutos.
- Productos agotados rechazados; no se pueden añadir líneas a un pedido ya aceptado.
- Permisos Hasura: `public` solo lee la carta; `user` crea y ve **solo sus** pedidos; `owner` ve todo y cambia estados.

### Puesta en marcha

1. Crea el proyecto en [app.nhost.io](https://app.nhost.io) (región Frankfurt `eu-central-1`).
2. En GitHub → *Settings → Secrets and variables → Actions* crea: `NHOST_SUBDOMAIN`, `NHOST_REGION`, `NHOST_ADMIN_SECRET` y `OWNER_EMAIL` (correo del dueño).
3. Ejecuta *Actions → “Nhost · Base de datos” → Run workflow*. Crea tablas, permisos y carga la carta.
4. El dueño se registra en la app con ese correo y se vuelve a ejecutar el workflow para darle el rol `owner`.
5. En Vercel: `NEXT_PUBLIC_NHOST_SUBDOMAIN` y `NEXT_PUBLIC_NHOST_REGION` (el *admin secret* **nunca** va a Vercel).
6. En Nhost → *Settings → Authentication*: añade la URL de Vercel a *Client URL* y *Allowed redirect URLs* (necesario para los correos de verificación y recuperación).

## Desarrollo

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # pruebas unitarias
npm run build      # compilación + ofuscación del código propio
```

CI (GitHub Actions): auditoría de dependencias, búsqueda de secretos, TypeScript, lint, tests, build y pruebas de seguridad de la BD sobre PostgreSQL real.
