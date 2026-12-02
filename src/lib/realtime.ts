import { createClient, type Client } from "graphql-ws";
import { getFreshAccessToken, graphqlWsUrl, isNhostConfigured } from "@/lib/nhost";

/**
 * Suscripciones en tiempo real (Hasura · graphql-ws) para:
 *  - el dueño: aviso instantáneo de pedidos nuevos;
 *  - el cliente: cambios de estado de sus pedidos.
 * Se reconecta solo y renueva el token en cada reconexión.
 */
let wsClient: Client | null = null;
const statusListeners = new Set<(connected: boolean) => void>();

function notifyStatus(connected: boolean) {
  statusListeners.forEach((cb) => cb(connected));
}

function getClient(): Client | null {
  if (typeof window === "undefined" || !isNhostConfigured()) return null;
  if (!wsClient) {
    wsClient = createClient({
      url: graphqlWsUrl(),
      lazy: true,
      keepAlive: 15_000,
      retryAttempts: Infinity,
      shouldRetry: () => true,
      retryWait: async (retries) => {
        const ms = Math.min(1000 * 2 ** retries, 15_000);
        await new Promise((r) => setTimeout(r, ms + Math.random() * 500));
      },
      connectionParams: async () => {
        const token = await getFreshAccessToken();
        return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      },
      on: {
        connected: () => notifyStatus(true),
        closed: () => notifyStatus(false),
        error: () => notifyStatus(false),
      },
    });
  }
  return wsClient;
}

export function onRealtimeStatus(cb: (connected: boolean) => void): () => void {
  statusListeners.add(cb);
  return () => statusListeners.delete(cb);
}

/** Cierra el socket (p. ej. al cerrar sesión) para que la próxima conexión use otro token. */
export function resetRealtime() {
  if (wsClient) {
    wsClient.dispose();
    wsClient = null;
  }
}

export function subscribe<T>(
  query: string,
  variables: Record<string, unknown>,
  onData: (data: T) => void,
  onError?: (err: unknown) => void,
): () => void {
  const client = getClient();
  if (!client) return () => {};
  return client.subscribe<T>(
    { query, variables },
    {
      next: (msg) => {
        if (msg.data) onData(msg.data as T);
      },
      error: (err) => onError?.(err),
      complete: () => {},
    },
  );
}
