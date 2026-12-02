# Base de datos (Nhost · PostgreSQL + Hasura)

- `migrations/`: esquema, triggers de seguridad y rol `owner` (idempotente).
- `seed-products.mjs`: carta inicial (38 productos), solo se carga si la tabla está vacía.
- `tests/`: pruebas de seguridad que se ejecutan en CI sobre PostgreSQL.

Se aplica automáticamente con el workflow **Nhost · Base de datos** al subir cambios en esta carpeta,
usando los secretos de GitHub `NHOST_SUBDOMAIN`, `NHOST_REGION`, `NHOST_ADMIN_SECRET` y `OWNER_EMAIL`.
