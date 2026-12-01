import { Account, Client, Databases, ID, Query } from "appwrite";

export const APPWRITE_CONFIG = {
  endpoint:
    process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "",
  databaseId:
    process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "rubiopubpedidos_db",
  productsCollectionId:
    process.env.NEXT_PUBLIC_APPWRITE_PRODUCTS_COLLECTION_ID || "products",
  ordersCollectionId:
    process.env.NEXT_PUBLIC_APPWRITE_ORDERS_COLLECTION_ID || "orders",
  adminEmail: (
    process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@pubrubio.es"
  ).toLowerCase(),
};

export function isAppwriteConfigured(): boolean {
  return Boolean(
    APPWRITE_CONFIG.endpoint &&
      APPWRITE_CONFIG.projectId &&
      APPWRITE_CONFIG.projectId.trim().length > 0
  );
}

let cachedClient: Client | null = null;

export function getAppwriteClient(): Client | null {
  if (!isAppwriteConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new Client()
      .setEndpoint(APPWRITE_CONFIG.endpoint)
      .setProject(APPWRITE_CONFIG.projectId);
  }
  return cachedClient;
}

export function getAppwriteServices() {
  const client = getAppwriteClient();
  if (!client) return null;
  return {
    client,
    account: new Account(client),
    databases: new Databases(client),
    ID,
    Query,
  };
}
