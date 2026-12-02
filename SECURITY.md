# Política de Seguridad — Pub Rubio Pedidos

## Medidas (OWASP Top 10)

- **Control de acceso (A01)**: permisos por rol en Hasura (`public`, `user`, `owner`); cada cliente solo puede leer sus pedidos. El rol `owner` se asigna desde el servidor, nunca desde el navegador.
- **Integridad de datos / lógica de negocio**: precios, totales, estado inicial y código del pedido se fijan con *triggers* de PostgreSQL. Límite de 5 pedidos / 10 min por usuario.
- **Fallos criptográficos (A02)**: HTTPS obligatorio (HSTS preload); contraseñas gestionadas por Nhost Auth (hash bcrypt); el token de recuperación se elimina de la URL y la página usa `Referrer-Policy: no-referrer` y `no-store`.
- **Inyección (A03)**: consultas GraphQL parametrizadas; validación `zod` en cliente y *CHECK constraints* en la BD.
- **Configuración (A05)**: CSP estricta (solo el propio dominio y el proyecto Nhost concreto), `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `COOP/CORP`, sin `X-Powered-By`, sin *source maps* en producción.
- **Componentes vulnerables (A06)**: `npm audit` en CI y Dependabot.
- **Autenticación (A07)**: contraseña mínima de 9 caracteres, recuperación sin revelar si el correo existe, límites de intentos de Nhost.
- **Secretos**: el *admin secret* solo vive en GitHub Secrets; CI busca secretos accidentales en el repositorio.
- **Código**: el JavaScript propio se ofusca tras la compilación.

## Reporte de vulnerabilidades

Abre un aviso privado (*Security → Report a vulnerability*) en el repositorio en lugar de un issue público.
