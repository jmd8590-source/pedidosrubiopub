import { createClient, type NhostClient } from "@nhost/nhost-js";

/**
 * Configuración pública de Nhost. El subdominio y la región NO son secretos
 * (aparecen en cualquier petición del navegador). El "admin secret" nunca
 * debe estar en el frontend ni en el repositorio.
 */
export const NHOST_CONFIG = {
  subdomain: (process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN || "").trim(),
  region: (process.env.NEXT_PUBLIC_NHOST_REGION || "").trim(),
};

export const OWNER_ROLE = "owner";

export function isNhostConfigured(): boolean {
  return /^[a-z0-9-]+$/.test(NHOST_CONFIG.subdomain) &&
    /^[a-z0-9-]+$/.test(NHOST_CONFIG.region);
}

let client: NhostClient | null = null;

export function getNhost(): NhostClient | null {
  if (!isNhostConfigured() || typeof window === "undefined") return null;
  if (!client) {
    client = createClient({
      subdomain: NHOST_CONFIG.subdomain,
      region: NHOST_CONFIG.region,
    });
  }
  return client;
}

export function graphqlWsUrl(): string {
  return `wss://${NHOST_CONFIG.subdomain}.graphql.${NHOST_CONFIG.region}.nhost.run/v1`;
}

/** Devuelve un access token válido (lo renueva si caduca en < 60 s). */
export async function getFreshAccessToken(): Promise<string | null> {
  const nhost = getNhost();
  if (!nhost) return null;
  try {
    const session = await nhost.refreshSession(60);
    return session?.accessToken ?? null;
  } catch {
    return null;
  }
}
