# PUB RUBIO — Pedidos Online (Desde 1987)

Aplicación web progresiva (**PWA**) 100% responsive para la gestión de carta y pedidos de **Pub Rubio**, lista para desplegar en **Vercel** y conectada a **Appwrite** (`rubiopubpedidos`).

## Características principales

- **Carta oficial completa (38 platos)**: Montados (incluidos Nº15 Tortilla de patatas y bacón, Nº16 Perrito caliente y Nº17 Huevo con chorizo), Pannini, Hamburguesas de carne ibérica, Pizzas y Acompañamientos.
- **Alérgenos exactos de la carta + filtro interactivo**: Iconografía vectorial para Gluten, Crustáceos/Marisco, Huevo, Pescado y Lácteos, con filtro para ocultar platos que contengan alérgenos seleccionados.
- **Personalización de platos**: Los clientes pueden quitar ingredientes individuales y añadir notas para cocina antes de añadir al pedido.
- **Traducción simultánea**: Español (`ES`), Inglés (`EN`) y Portugués (`PT`).
- **Modo Claro y Oscuro**: Inspirado en papel artesanal y la pizarra clásica de Pub Rubio.
- **Panel de Administración (`/admin`)**:
  - Control de existencias (stock) y etiqueta **Novedad** en un clic.
  - Alta, edición y eliminación de productos **y sus ingredientes**, precios y alérgenos.
  - **Facturación mensual** con gráfica de evolución de 6 meses, KPIs, productos más vendidos y exportación a CSV.
  - Gestión de pedidos internos (pago en barra en efectivo o tarjeta).
  - **Generador de Cartel QR imprimible en folio A4** + descarga de QR en PNG.
- **Accesibilidad WCAG 2.1 AA+**: Barra flotante con tamaño de fuente (100% / 112% / 125%), alto contraste, fuente para dislexia (`Atkinson Hyperlegible`), reducción de animaciones y resaltado de enlaces.
- **Seguridad y Privacidad**: Cabeceras HTTP estrictas (CSP, HSTS, X-Frame-Options, Permissions-Policy), validación `zod`, banner de cookies RGPD/LSSI, Dependabot y CI en GitHub Actions.
- **PWA instalable**: `manifest.webmanifest` + Service Worker con soporte offline.

---

## Configuración de Appwrite (`rubiopubpedidos`)

La app incluye un **modo preview local** automático para probar todas las funciones de inmediato (Admin demo: `admin@pubrubio.es` / `PubRubio1987!`).

Para conectarla a tu proyecto real de Appwrite Cloud:

1. Crea un proyecto en Appwrite llamado **`rubiopubpedidos`**.
2. Añade una plataforma Web con tu dominio de Vercel y `localhost`.
3. Crea un usuario administrador en Appwrite Auth y asígnale la etiqueta (**Label**) `admin`.
4. Copia `.env.example` a `.env.local` y completa:
   ```env
   NEXT_PUBLIC_SITE_URL=https://tu-dominio.vercel.app
   NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   NEXT_PUBLIC_APPWRITE_PROJECT_ID=rubiopubpedidos
   NEXT_PUBLIC_APPWRITE_DATABASE_ID=rubiopubpedidos_db
   NEXT_PUBLIC_APPWRITE_PRODUCTS_COLLECTION_ID=products
   NEXT_PUBLIC_APPWRITE_ORDERS_COLLECTION_ID=orders
   NEXT_PUBLIC_ADMIN_EMAIL=admin@pubrubio.es
   APPWRITE_API_KEY=tu_api_key_con_permisos_de_databases
   ```
5. Ejecuta el script automático para crear la base de datos, las colecciones y cargar los 38 productos de la carta:
   ```bash
   npm run setup:appwrite
   ```

## Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. Importa `pedidosrubiopub` en Vercel.
3. Añade las variables `NEXT_PUBLIC_*` en **Project Settings → Environment Variables** (no subas `APPWRITE_API_KEY` al entorno cliente).
4. Despliega y usa la pestaña **Cartel QR A4** en `/admin` para imprimir el QR oficial de tu local.
