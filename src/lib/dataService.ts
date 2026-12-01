import { buildDemoOrders, INITIAL_MENU_PRODUCTS } from "@/data/menuSeed";
import {
  APPWRITE_CONFIG,
  getAppwriteServices,
  isAppwriteConfigured,
} from "@/lib/appwrite";
import { orderInputSchema, productInputSchema } from "@/lib/validation";
import type {
  AllergenId,
  AuthUser,
  CategoryId,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  PickupType,
  Product,
} from "@/types/menu";

const STORAGE_KEYS = {
  products: "pubrubio_products_v1",
  orders: "pubrubio_orders_v1",
  users: "pubrubio_users_v1",
  session: "pubrubio_session_v1",
};

export const DEMO_ADMIN_CREDENTIALS = {
  email: APPWRITE_CONFIG.adminEmail,
  password: "PubRubio1987!",
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readLocal<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function mapAppwriteProduct(doc: Record<string, unknown>): Product {
  return {
    id: String(doc.$id),
    number:
      typeof doc.number === "number" && doc.number > 0 ? doc.number : null,
    category: (doc.category as CategoryId) || "montados",
    name: {
      es: String(doc.nameEs || ""),
      en: String(doc.nameEn || doc.nameEs || ""),
      pt: String(doc.namePt || doc.nameEs || ""),
    },
    description:
      doc.descriptionEs || doc.descriptionEn || doc.descriptionPt
        ? {
            es: String(doc.descriptionEs || ""),
            en: String(doc.descriptionEn || doc.descriptionEs || ""),
            pt: String(doc.descriptionPt || doc.descriptionEs || ""),
          }
        : undefined,
    ingredients: Array.isArray(doc.ingredients)
      ? (doc.ingredients as string[])
      : [],
    allergens: Array.isArray(doc.allergens)
      ? (doc.allergens as AllergenId[])
      : [],
    price: Number(doc.price || 0),
    inStock: Boolean(doc.inStock ?? true),
    isNew: Boolean(doc.isNew ?? false),
    sortOrder: Number(doc.sortOrder ?? 999),
    createdAt: doc.$createdAt ? String(doc.$createdAt) : undefined,
    updatedAt: doc.$updatedAt ? String(doc.$updatedAt) : undefined,
  };
}

function serializeProductForAppwrite(product: Omit<Product, "id">) {
  return {
    number: product.number ?? 0,
    category: product.category,
    nameEs: product.name.es,
    nameEn: product.name.en,
    namePt: product.name.pt,
    descriptionEs: product.description?.es || "",
    descriptionEn: product.description?.en || "",
    descriptionPt: product.description?.pt || "",
    ingredients: product.ingredients,
    allergens: product.allergens,
    price: product.price,
    inStock: product.inStock,
    isNew: product.isNew,
    sortOrder: product.sortOrder ?? 999,
  };
}

function mapAppwriteOrder(doc: Record<string, unknown>): Order {
  let items: OrderItemSnapshot[] = [];
  if (typeof doc.itemsJson === "string") {
    try {
      items = JSON.parse(doc.itemsJson) as OrderItemSnapshot[];
    } catch {
      items = [];
    }
  }
  return {
    id: String(doc.$id),
    orderCode: String(doc.orderCode || "PR-0000"),
    customerName: String(doc.customerName || "Cliente"),
    customerPhone: doc.customerPhone ? String(doc.customerPhone) : undefined,
    userId: doc.userId ? String(doc.userId) : "guest",
    pickupType: (doc.pickupType as PickupType) || "bar",
    paymentMethod: (doc.paymentMethod as PaymentMethod) || "cash",
    notes: doc.notes ? String(doc.notes) : undefined,
    items,
    total: Number(doc.total || 0),
    status: (doc.status as OrderStatus) || "pending",
    createdAt: String(doc.$createdAt || doc.createdAt || new Date().toISOString()),
  };
}

export function getDataSourceMode(): "appwrite" | "local" {
  return isAppwriteConfigured() ? "appwrite" : "local";
}

// ======================= PRODUCTS =======================

export async function fetchProducts(): Promise<Product[]> {
  const services = getAppwriteServices();
  if (services) {
    try {
      const res = await services.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.productsCollectionId,
        [services.Query.limit(200), services.Query.orderAsc("sortOrder")]
      );
      if (res.documents.length > 0) {
        return res.documents.map((doc) =>
          mapAppwriteProduct(doc as unknown as Record<string, unknown>)
        );
      }
    } catch {
      // Fallback smoothly if Appwrite project isn't initialized yet
    }
  }

  const stored = readLocal<Product[] | null>(STORAGE_KEYS.products, null);
  if (stored && stored.length > 0) {
    return [...stored].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  writeLocal(STORAGE_KEYS.products, INITIAL_MENU_PRODUCTS);
  return [...INITIAL_MENU_PRODUCTS];
}

export async function createProduct(
  input: Omit<Product, "id">
): Promise<Product> {
  const parsed = productInputSchema.parse(input);
  const sortOrder = parsed.sortOrder ?? Date.now() % 10000;
  const payload: Omit<Product, "id"> = {
    ...parsed,
    sortOrder,
  };

  const services = getAppwriteServices();
  if (services) {
    try {
      const doc = await services.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.productsCollectionId,
        services.ID.unique(),
        serializeProductForAppwrite(payload)
      );
      return mapAppwriteProduct(doc as unknown as Record<string, unknown>);
    } catch {
      // Fall through to local persistence
    }
  }

  const current = await fetchProducts();
  const created: Product = {
    ...payload,
    id: `prod-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  writeLocal(STORAGE_KEYS.products, [...current, created]);
  return created;
}

export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, "id">>
): Promise<Product> {
  const current = await fetchProducts();
  const existing = current.find((p) => p.id === id);
  if (!existing) {
    throw new Error("Product not found");
  }

  const merged: Omit<Product, "id"> = {
    number: updates.number !== undefined ? updates.number : existing.number,
    category: updates.category ?? existing.category,
    name: updates.name ?? existing.name,
    description:
      updates.description !== undefined
        ? updates.description
        : existing.description,
    ingredients: updates.ingredients ?? existing.ingredients,
    allergens: updates.allergens ?? existing.allergens,
    price: updates.price ?? existing.price,
    inStock: updates.inStock ?? existing.inStock,
    isNew: updates.isNew ?? existing.isNew,
    sortOrder: updates.sortOrder ?? existing.sortOrder,
  };

  productInputSchema.parse(merged);

  const services = getAppwriteServices();
  if (services) {
    try {
      const doc = await services.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.productsCollectionId,
        id,
        serializeProductForAppwrite(merged)
      );
      return mapAppwriteProduct(doc as unknown as Record<string, unknown>);
    } catch {
      // Fall through to local persistence
    }
  }

  const updated: Product = {
    ...merged,
    id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  writeLocal(
    STORAGE_KEYS.products,
    current.map((p) => (p.id === id ? updated : p))
  );
  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  const services = getAppwriteServices();
  if (services) {
    try {
      await services.databases.deleteDocument(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.productsCollectionId,
        id
      );
      return;
    } catch {
      // Fall through to local persistence
    }
  }

  const current = await fetchProducts();
  writeLocal(
    STORAGE_KEYS.products,
    current.filter((p) => p.id !== id)
  );
}

// ======================= ORDERS =======================

export async function fetchOrders(userId?: string): Promise<Order[]> {
  const services = getAppwriteServices();
  if (services) {
    try {
      const queries = [
        services.Query.limit(200),
        services.Query.orderDesc("$createdAt"),
      ];
      if (userId) {
        queries.push(services.Query.equal("userId", userId));
      }
      const res = await services.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.ordersCollectionId,
        queries
      );
      return res.documents.map((doc) =>
        mapAppwriteOrder(doc as unknown as Record<string, unknown>)
      );
    } catch {
      // Fall through to local persistence
    }
  }

  let stored = readLocal<Order[] | null>(STORAGE_KEYS.orders, null);
  if (!stored) {
    stored = buildDemoOrders();
    writeLocal(STORAGE_KEYS.orders, stored);
  }
  const sorted = [...stored].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return userId ? sorted.filter((o) => o.userId === userId) : sorted;
}

export async function createOrder(input: {
  customerName: string;
  customerPhone?: string;
  userId?: string;
  pickupType: PickupType;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItemSnapshot[];
}): Promise<Order> {
  const parsed = orderInputSchema.parse(input);
  const total = Number(
    parsed.items
      .reduce((acc, item) => acc + item.unitPrice * item.quantity, 0)
      .toFixed(2)
  );
  const orderCode = `PR-${Math.floor(1000 + Math.random() * 9000)}`;
  const nowIso = new Date().toISOString();

  const services = getAppwriteServices();
  if (services) {
    try {
      const doc = await services.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.ordersCollectionId,
        services.ID.unique(),
        {
          orderCode,
          customerName: parsed.customerName,
          customerPhone: parsed.customerPhone || "",
          userId: input.userId || "guest",
          pickupType: parsed.pickupType,
          paymentMethod: parsed.paymentMethod,
          notes: parsed.notes || "",
          itemsJson: JSON.stringify(parsed.items),
          total,
          status: "pending",
        }
      );
      return mapAppwriteOrder(doc as unknown as Record<string, unknown>);
    } catch {
      // Fall through to local persistence
    }
  }

  const order: Order = {
    id: `ord-${Date.now()}`,
    orderCode,
    customerName: parsed.customerName,
    customerPhone: parsed.customerPhone,
    userId: input.userId || "guest",
    pickupType: parsed.pickupType,
    paymentMethod: parsed.paymentMethod,
    notes: parsed.notes,
    items: parsed.items,
    total,
    status: "pending",
    createdAt: nowIso,
  };

  const current = await fetchOrders();
  writeLocal(STORAGE_KEYS.orders, [order, ...current]);
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order> {
  const services = getAppwriteServices();
  if (services) {
    try {
      const doc = await services.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.ordersCollectionId,
        id,
        { status }
      );
      return mapAppwriteOrder(doc as unknown as Record<string, unknown>);
    } catch {
      // Fall through to local persistence
    }
  }

  const current = await fetchOrders();
  const target = current.find((o) => o.id === id);
  if (!target) throw new Error("Order not found");
  const updated: Order = { ...target, status };
  writeLocal(
    STORAGE_KEYS.orders,
    current.map((o) => (o.id === id ? updated : o))
  );
  return updated;
}

// ======================= AUTH =======================

interface LocalUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  isAdmin: boolean;
}

async function hashPasswordClient(password: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(`pubrubio1987:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return password;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const services = getAppwriteServices();
  if (services) {
    try {
      const account = await services.account.get();
      const labels = Array.isArray(account.labels) ? account.labels : [];
      const isAdmin =
        labels.includes("admin") ||
        account.email.toLowerCase() === APPWRITE_CONFIG.adminEmail;
      return {
        id: account.$id,
        name: account.name || account.email.split("@")[0],
        email: account.email,
        isAdmin,
      };
    } catch {
      return null;
    }
  }

  return readLocal<AuthUser | null>(STORAGE_KEYS.session, null);
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const services = getAppwriteServices();
  if (services) {
    await services.account.create(
      services.ID.unique(),
      normalizedEmail,
      password,
      name.trim()
    );
    await services.account.createEmailPasswordSession(normalizedEmail, password);
    const user = await getCurrentUser();
    if (!user) throw new Error("Session error");
    return user;
  }

  const users = readLocal<LocalUserRecord[]>(STORAGE_KEYS.users, []);
  if (
    users.some((u) => u.email === normalizedEmail) ||
    normalizedEmail === DEMO_ADMIN_CREDENTIALS.email
  ) {
    throw new Error("EMAIL_EXISTS");
  }
  const passwordHash = await hashPasswordClient(password);
  const record: LocalUserRecord = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    isAdmin: false,
  };
  writeLocal(STORAGE_KEYS.users, [...users, record]);
  const session: AuthUser = {
    id: record.id,
    name: record.name,
    email: record.email,
    isAdmin: false,
  };
  writeLocal(STORAGE_KEYS.session, session);
  return session;
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const services = getAppwriteServices();
  if (services) {
    await services.account.createEmailPasswordSession(normalizedEmail, password);
    const user = await getCurrentUser();
    if (!user) throw new Error("INVALID_CREDENTIALS");
    return user;
  }

  if (
    normalizedEmail === DEMO_ADMIN_CREDENTIALS.email &&
    password === DEMO_ADMIN_CREDENTIALS.password
  ) {
    const adminSession: AuthUser = {
      id: "admin-pubrubio",
      name: "Administrador Pub Rubio",
      email: DEMO_ADMIN_CREDENTIALS.email,
      isAdmin: true,
    };
    writeLocal(STORAGE_KEYS.session, adminSession);
    return adminSession;
  }

  const users = readLocal<LocalUserRecord[]>(STORAGE_KEYS.users, []);
  const passwordHash = await hashPasswordClient(password);
  const match = users.find(
    (u) => u.email === normalizedEmail && u.passwordHash === passwordHash
  );
  if (!match) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const session: AuthUser = {
    id: match.id,
    name: match.name,
    email: match.email,
    isAdmin: match.isAdmin,
  };
  writeLocal(STORAGE_KEYS.session, session);
  return session;
}

export async function logoutUser(): Promise<void> {
  const services = getAppwriteServices();
  if (services) {
    try {
      await services.account.deleteSession("current");
    } catch {
      // ignore
    }
  }
  if (isBrowser()) {
    window.localStorage.removeItem(STORAGE_KEYS.session);
  }
}
