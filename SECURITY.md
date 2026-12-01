# Política de Seguridad — Pub Rubio Pedidos

## Medidas implementadas en la aplicación

1. **Cabeceras HTTP de seguridad estrictas** (`next.config.ts`):
   - `Content-Security-Policy` (CSP) restrictiva limitada al propio dominio y a Appwrite Cloud.
   - `Strict-Transport-Security` (HSTS) con `preload` y `includeSubDomains`.
   - `X-Frame-Options: DENY` y `frame-ancestors 'none'` contra ataques Clickjacking.
   - `X-Content-Type-Options: nosniff` contra MIME sniffing.
   - `Referrer-Policy: strict-origin-when-cross-origin`.
   - `Permissions-Policy` bloqueando cámara, micrófono y geolocalización innecesarios.
   - Cabecera `X-Powered-By` desactivada.
2. **Validación y saneamiento de entradas**:
   - Todos los formularios de pedidos, registro y administración validan y sanean los datos con `zod` antes de persistirlos en Appwrite.
3. **Protección del panel de administración**:
   - Autenticación mediante Appwrite Auth con verificación de rol/etiqueta `admin` y sesiones seguras.
   - Las claves de servidor (`APPWRITE_API_KEY`) nunca se exponen al cliente ni se suben al repositorio.
4. **Privacidad y Cookies (RGPD / LSSI)**:
   - Banner y gestor granular de cookies (Técnicas necesarias, Preferencias y Analítica) con preferencia revocable en cualquier momento.
5. **Seguridad del repositorio**:
   - `.gitignore` blindado contra fuga de archivos `.env*`, certificados y claves privadas.
   - Actualizaciones automáticas de dependencias mediante Dependabot (`.github/dependabot.yml`).
   - Integración continua con `npm audit`, lint, typecheck y verificación de compilación en cada `push` y `pull request`.

## Reporte de vulnerabilidades

Si detectas un problema de seguridad, por favor abre un aviso privado al responsable del repositorio en lugar de publicarlo en un issue abierto.
