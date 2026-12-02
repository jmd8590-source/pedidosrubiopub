import { INITIAL_MENU_PRODUCTS } from "@/data/menuSeed";
import { getNhost, isNhostConfigured, OWNER_ROLE } from "@/lib/nhost";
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

/**
 * Capa de datos de la app sobre Nhost (Hasura GraphQL + Auth).
 *
 * Importante: si Nhost falla NO se guarda nada "en local" haciendo creer al
 * cliente que su pedido ha llegado. Se lanza un error y la interfaz lo avisa.
 */

export type DataErrorCode =
  | "NOT_CONFIGURED"
  | "LOGIN_REQUIRED"
  | "EMAIL_EXISTS"
  | "INVALID_CREDENTIALS"
  | "EMAIL_NOT_VERIFIED"
  | "WEAK_PASSWORD"
  | "RATE_LIMIT"
  | "PRODUCT_UNAVAILABLE"
  | "NETWORK"
  | "UNKNOWN";

export class DataError extends Error {
  constructor(public code: DataErrorCode) {
    super(code);
    this.name = "DataError";
  }
}

export function getDataSourceMode(): "nhost" | "offline" {
  return isNhostConfigured() ? "nhost" : "offline";
}

function requireNhost() {
  const nhost = getNhost();
  if (!nhost) throw new DataError("NOT_CONFIGURED");
  return nhost;
}

function extractMessage(err: unknown): string {
  if (!err || typeof err !== "object") return String(err ?? "");
  const anyErr = err as { message?: string; body?: unknown };
  const body = anyErr.body as
    | { errors?: { message?: string }[]; error?: string; message?: string }
    | undefined;
  return [
    anyErr.message,
    body?.error,
    body?.message,
    ...(body?.errors?.map((e) => e.message) ?? []),
  ]
    .filter(Boolean)
    .join(" | ");
}

function toDataError(err: unknown): DataError {
  if (err instanceof DataError) return err;
  const msg = extractMessage(err);
  if (/RATE_LIMIT|too-many-requests|too many requests/i.test(msg)) return new DataError("RATE_LIMIT");
  if (/PRODUCT_UNAVAILABLE/.test(msg)) return new DataError("PRODUCT_UNAVAILABLE");
  if (/LOGIN_REQUIRED|JWT|jwt/.test(msg)) return new DataError("LOGIN_REQUIRED");
  if (/email-already-in-use|already in use|already exists/i.test(msg)) return new DataError("EMAIL_EXISTS");
  if (/unverified|not verified|email-not-verified/i.test(msg)) return new DataError("EMAIL_NOT_VERIFIED");
  if (/password.*(pwned|weak|short|length)|password-too-short|password-in-hibp/i.test(msg)) return new DataError("WEAK_PASSWORD");
  if (/invalid-email-password|incorrect|invalid email or password|unauthorized/i.test(msg)) return new DataError("INVALID_CREDENTIALS");
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return new DataError("NETWORK");
  return new DataError("UNKNOWN");
}

async function gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const nhost = requireNhost();
  try {
    const res = await nhost.graphql.request<T>({ query, variables });
    if (!res.body.data) throw new DataError("UNKNOWN");
    return res.body.data;
  } catch (err) {
    throw toDataError(err);
  }
}

// ======================= MAPPERS =======================

interface ProductRow {
  id: string;
  number: number | null;
  category: string;
  name_es: string;
  name_en: string;
  name_pt: string;
  description_es: string;
  description_en: string;
  description_pt: string;
  ingredients: string[];
  allergens: string[];
  price: number | string;
  in_stock: boolean;
  is_new: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const PRODUCT_FIELDS = `id number category name_es name_en name_pt description_es description_en description_pt ingredients allergens price in_stock is_new sort_order created_at updated_at`;

function mapProduct(row: ProductRow): Product {
  const hasDescription = Boolean(row.description_es || row.description_en || row.description_pt);
  return {
    id: row.id,
    number: row.number && row.number > 0 ? row.number : null,
    category: row.category as CategoryId,
    name: {
      es: row.name_es,
      en: row.name_en || row.name_es,
      pt: row.name_pt || row.name_es,
    },
    description: hasDescription
      ? {
          es: row.description_es,
          en: row.description_en || row.description_es,
          pt: row.description_pt || row.description_es,
        }
      : undefined,
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    allergens: (Array.isArray(row.allergens) ? row.allergens : []) as AllergenId[],
    price: Number(row.price),
    inStock: row.in_stock,
    isNew: row.is_new,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeProduct(p: Omit<Product, "id">) {
  return {
    number: p.number ?? null,
    category: p.category,
    name_es: p.name.es,
    name_en: p.name.en,
    name_pt: p.name.pt,
    description_es: p.description?.es || "",
    description_en: p.description?.en || "",
    description_pt: p.description?.pt || "",
    ingredients: p.ingredients,
    allergens: p.allergens,
    price: p.price,
    in_stock: p.inStock,
    is_new: p.isNew,
    sort_order: p.sortOrder ?? 999,
  };
}

export interface OrderRow {
  id: string;
  order_code: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  pickup_type: string;
  payment_method: string;
  notes: string;
  status: string;
  total: number | string;
  items_count: number;
  seen_at: string | null;
  created_at: string;
  items: {
    product_id: string | null;
    product_number: number | null;
    product_name: string;
    unit_price: number | string;
    quantity: number;
    removed_ingredients: string[];
    notes: string;
  }[];
}

export const ORDER_FIELDS = `id order_code user_id customer_name customer_phone pickup_type payment_method notes status total items_count seen_at created_at items(order_by: {created_at: asc}) { product_id product_number product_name unit_price quantity removed_ingredients notes }`;

export function mapOrder(row: OrderRow): Order {
  const items: OrderItemSnapshot[] = (row.items || []).map((it) => ({
    productId: it.product_id || "",
    productNumber: it.product_number,
    name: it.product_name,
    unitPrice: Number(it.unit_price),
    quantity: it.quantity,
    removedIngredients: Array.isArray(it.removed_ingredients) ? it.removed_ingredients : [],
    notes: it.notes || "",
  }));
  return {
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone || undefined,
    userId: row.user_id || undefined,
    pickupType: row.pickup_type as PickupType,
    paymentMethod: row.payment_method as PaymentMethod,
    notes: row.notes || undefined,
    items,
    total: Number(row.total),
    status: row.status as OrderStatus,
    itemsCount: row.items_count,
    seenAt: row.seen_at,
    createdAt: row.created_at,
  };
}

// ======================= PRODUCTS =======================

export async function fetchProducts(): Promise<Product[]> {
  if (!getNhost()) {
    // Sin backend configurado solo se muestra la carta (no se puede pedir).
    return [...INITIAL_MENU_PRODUCTS].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const data = await gql<{ products: ProductRow[] }>(
    `query Products { products(order_by: [{sort_order: asc}, {created_at: asc}]) { ${PRODUCT_FIELDS} } }`,
  );
  return data.products.map(mapProduct);
}

export async function createProduct(input: Omit<Product, "id">): Promise<Product> {
  const parsed = productInputSchema.parse(input);
  const data = await gql<{ insert_products_one: ProductRow }>(
    `mutation CreateProduct($obj: products_insert_input!) { insert_products_one(object: $obj) { ${PRODUCT_FIELDS} } }`,
    { obj: serializeProduct({ ...parsed, sortOrder: parsed.sortOrder ?? 999 }) },
  );
  return mapProduct(data.insert_products_one);
}

export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, "id">>,
  current?: Product,
): Promise<Product> {
  if (!current) throw new DataError("UNKNOWN");
  const merged: Omit<Product, "id"> = {
    number: updates.number !== undefined ? updates.number : current.number,
    category: updates.category ?? current.category,
    name: updates.name ?? current.name,
    description: updates.description !== undefined ? updates.description : current.description,
    ingredients: updates.ingredients ?? current.ingredients,
    allergens: updates.allergens ?? current.allergens,
    price: updates.price ?? current.price,
    inStock: updates.inStock ?? current.inStock,
    isNew: updates.isNew ?? current.isNew,
    sortOrder: updates.sortOrder ?? current.sortOrder,
  };
  const parsed = productInputSchema.parse(merged);
  const data = await gql<{ update_products_by_pk: ProductRow | null }>(
    `mutation UpdateProduct($id: uuid!, $set: products_set_input!) { update_products_by_pk(pk_columns: {id: $id}, _set: $set) { ${PRODUCT_FIELDS} } }`,
    { id, set: serializeProduct({ ...parsed, sortOrder: parsed.sortOrder ?? current.sortOrder }) },
  );
  if (!data.update_products_by_pk) throw new DataError("UNKNOWN");
  return mapProduct(data.update_products_by_pk);
}

export async function deleteProduct(id: string): Promise<void> {
  await gql(`mutation DeleteProduct($id: uuid!) { delete_products_by_pk(id: $id) { id } }`, { id });
}

// ======================= ORDERS =======================

export async function fetchOrders(): Promise<Order[]> {
  const nhost = getNhost();
  if (!nhost || !nhost.getUserSession()) return [];
  // Los permisos de Hasura filtran: el cliente solo recibe SUS pedidos,
  // el dueño recibe todos.
  const data = await gql<{ orders: OrderRow[] }>(
    `query Orders { orders(order_by: {created_at: desc}, limit: 500) { ${ORDER_FIELDS} } }`,
  );
  return data.orders.map(mapOrder);
}

export async function createOrder(input: {
  customerName: string;
  customerPhone?: string;
  pickupType: PickupType;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItemSnapshot[];
}): Promise<Order> {
  const nhost = requireNhost();
  if (!nhost.getUserSession()) throw new DataError("LOGIN_REQUIRED");
  const parsed = orderInputSchema.parse(input);

  // El precio y el total los fija la base de datos (triggers), no el navegador.
  const obj = {
    customer_name: parsed.customerName,
    customer_phone: (parsed.customerPhone || "").replace(/[^0-9+() .-]/g, "").slice(0, 25),
    pickup_type: parsed.pickupType,
    payment_method: parsed.paymentMethod,
    notes: parsed.notes || "",
    items: {
      data: parsed.items.map((it) => ({
        product_id: it.productId,
        quantity: it.quantity,
        removed_ingredients: it.removedIngredients,
        notes: it.notes,
      })),
    },
  };
  const created = await gql<{ insert_orders_one: { id: string } }>(
    `mutation CreateOrder($obj: orders_insert_input!) { insert_orders_one(object: $obj) { id } }`,
    { obj },
  );
  const data = await gql<{ orders_by_pk: OrderRow | null }>(
    `query Order($id: uuid!) { orders_by_pk(id: $id) { ${ORDER_FIELDS} } }`,
    { id: created.insert_orders_one.id },
  );
  if (!data.orders_by_pk) throw new DataError("UNKNOWN");
  return mapOrder(data.orders_by_pk);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await gql(
    `mutation SetStatus($id: uuid!, $status: String!) { update_orders_by_pk(pk_columns: {id: $id}, _set: {status: $status}) { id } }`,
    { id, status },
  );
}

export async function markOrderSeen(id: string): Promise<void> {
  await gql(
    `mutation Seen($id: uuid!, $at: timestamptz!) { update_orders_by_pk(pk_columns: {id: $id}, _set: {seen_at: $at}) { id } }`,
    { id, at: new Date().toISOString() },
  );
}

// ======================= AUTH =======================

function sessionToUser(): AuthUser | null {
  const nhost = getNhost();
  const session = nhost?.getUserSession();
  const u = session?.user;
  if (!u) return null;
  const claims = session.decodedToken?.["https://hasura.io/jwt/claims"] as
    | Record<string, unknown>
    | undefined;
  const allowed = Array.isArray(claims?.["x-hasura-allowed-roles"])
    ? (claims?.["x-hasura-allowed-roles"] as string[])
    : u.roles;
  return {
    id: u.id,
    name: u.displayName || (u.email ? u.email.split("@")[0] : "Cliente"),
    email: u.email || "",
    // Solo afecta a la interfaz: la seguridad real la aplica Hasura con el rol del JWT.
    isAdmin: u.defaultRole === OWNER_ROLE && allowed.includes(OWNER_ROLE),
  };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const nhost = getNhost();
  if (!nhost) return null;
  try {
    await nhost.refreshSession(60);
  } catch {
    // sesión caducada o sin red: se trata como invitado
  }
  return sessionToUser();
}

export function onAuthChange(callback: (user: AuthUser | null) => void): () => void {
  const nhost = getNhost();
  if (!nhost) return () => {};
  return nhost.sessionStorage.onChange(() => callback(sessionToUser()));
}

function siteUrl(path: string): string {
  return `${window.location.origin}${path}`;
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<{ user: AuthUser | null; needsVerification: boolean }> {
  const nhost = requireNhost();
  try {
    const res = await nhost.auth.signUpEmailPassword({
      email: email.trim().toLowerCase(),
      password,
      options: {
        displayName: name.trim(),
        redirectTo: siteUrl("/"),
      },
    });
    if (res.body.session) return { user: sessionToUser(), needsVerification: false };
    return { user: null, needsVerification: true };
  } catch (err) {
    throw toDataError(err);
  }
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  const nhost = requireNhost();
  try {
    const res = await nhost.auth.signInEmailPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (!res.body.session) throw new DataError("INVALID_CREDENTIALS");
  } catch (err) {
    throw toDataError(err);
  }
  const user = sessionToUser();
  if (!user) throw new DataError("INVALID_CREDENTIALS");
  return user;
}

export async function logoutUser(): Promise<void> {
  const nhost = getNhost();
  if (!nhost) return;
  const session = nhost.getUserSession();
  try {
    if (session?.refreshToken) {
      await nhost.auth.signOut({ refreshToken: session.refreshToken });
    }
  } catch {
    // aunque falle la red, se borra la sesión local
  } finally {
    nhost.clearSession();
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  const nhost = requireNhost();
  try {
    await nhost.auth.sendPasswordResetEmail({
      email: email.trim().toLowerCase(),
      options: { redirectTo: siteUrl("/reset-password") },
    });
  } catch (err) {
    const e = toDataError(err);
    // No revelamos si el correo existe o no (evita enumeración de usuarios).
    if (e.code === "RATE_LIMIT" || e.code === "NETWORK" || e.code === "NOT_CONFIGURED") throw e;
  }
}

/** Paso 2 del "¿has olvidado la contraseña?": canjea el token del enlace del correo. */
export async function startPasswordResetSession(refreshToken: string): Promise<boolean> {
  const nhost = requireNhost();
  try {
    const res = await nhost.auth.refreshToken({ refreshToken });
    return Boolean(res.body?.accessToken);
  } catch {
    return false;
  }
}

export async function changePassword(newPassword: string): Promise<void> {
  const nhost = requireNhost();
  try {
    await nhost.auth.changeUserPassword({ newPassword });
  } catch (err) {
    throw toDataError(err);
  }
}
