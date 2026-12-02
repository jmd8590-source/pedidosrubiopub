/**
 * Configura la base de datos de Pub Rubio en Nhost (PostgreSQL + Hasura).
 *
 *  1. Ejecuta database/migrations/*.sql (idempotente).
 *  2. Registra las tablas y relaciones en Hasura.
 *  3. Define permisos por rol: public (sin sesión), user (cliente), owner (dueño).
 *  4. Carga la carta oficial si la tabla products está vacía.
 *  5. (Opcional) Promociona a OWNER_EMAIL al rol "owner".
 *
 * Variables de entorno (NUNCA en el repositorio; en GitHub → Settings → Secrets):
 *   NHOST_SUBDOMAIN, NHOST_REGION, NHOST_ADMIN_SECRET, OWNER_EMAIL (opcional)
 *
 * Uso:  node scripts/nhost-setup.mjs
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SEED_PRODUCTS } from "../database/seed-products.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const SUBDOMAIN = (process.env.NHOST_SUBDOMAIN || "").trim();
const REGION = (process.env.NHOST_REGION || "").trim();
const ADMIN_SECRET = process.env.NHOST_ADMIN_SECRET || "";
const OWNER_EMAIL = (process.env.OWNER_EMAIL || "").trim().toLowerCase();

if (!SUBDOMAIN || !REGION || !ADMIN_SECRET) {
  console.error("Faltan NHOST_SUBDOMAIN, NHOST_REGION o NHOST_ADMIN_SECRET.");
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(SUBDOMAIN) || !/^[a-z0-9-]+$/.test(REGION)) {
  console.error("NHOST_SUBDOMAIN / NHOST_REGION tienen un formato no válido.");
  process.exit(1);
}

// NHOST_HASURA_URL solo se usa para pruebas locales.
const HASURA =
  process.env.NHOST_HASURA_URL || `https://${SUBDOMAIN}.hasura.${REGION}.nhost.run`;

async function hasura(endpoint, body) {
  const res = await fetch(`${HASURA}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": ADMIN_SECRET,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 300) };
  }
  if (!res.ok) {
    const err = new Error(json?.error || json?.message || `HTTP ${res.status}`);
    err.code = json?.code;
    err.status = res.status;
    throw err;
  }
  return json;
}

const runSql = (sql) =>
  hasura("/v2/query", {
    type: "run_sql",
    args: { source: "default", sql, cascade: false, read_only: false },
  });

const metadata = (type, args) => hasura("/v1/metadata", { type, args });

/** Ejecuta una operación de metadatos ignorando "ya existe / no existe". */
async function meta(label, type, args, { ignore = [] } = {}) {
  try {
    await metadata(type, args);
    console.log(`✓ ${label}`);
  } catch (e) {
    const benign = [
      "already-tracked",
      "already-exists",
      "not-exists",
      ...ignore,
    ];
    if (benign.includes(e.code) || /already|not exist/i.test(e.message)) {
      console.log(`• ${label} (${e.code || "sin cambios"})`);
    } else {
      throw new Error(`${label}: ${e.message}`);
    }
  }
}

const table = (name) => ({ schema: "public", name });

async function setPermission(kind, tableName, role, permission) {
  await meta(
    `limpiar ${kind} ${tableName}/${role}`,
    `pg_drop_${kind}_permission`,
    { source: "default", table: table(tableName), role },
  );
  await meta(`${kind} ${tableName}/${role}`, `pg_create_${kind}_permission`, {
    source: "default",
    table: table(tableName),
    role,
    permission,
  });
}

const sqlString = (v) => `'${String(v).replace(/'/g, "''")}'`;
const sqlJson = (v) => `${sqlString(JSON.stringify(v))}::jsonb`;

async function main() {
  console.log(`→ Proyecto Nhost: ${SUBDOMAIN} (${REGION})`);

  // 1) Migraciones SQL
  const dir = path.join(root, "database", "migrations");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    await runSql(await readFile(path.join(dir, file), "utf8"));
    console.log(`✓ SQL ${file}`);
  }

  // 2) Tablas y relaciones
  for (const name of ["products", "orders", "order_items"]) {
    await meta(`track ${name}`, "pg_track_table", {
      source: "default",
      table: table(name),
    });
  }
  await meta("rel orders.items", "pg_create_array_relationship", {
    source: "default",
    table: table("orders"),
    name: "items",
    using: {
      foreign_key_constraint_on: {
        table: table("order_items"),
        columns: ["order_id"],
      },
    },
  });
  await meta("rel order_items.order", "pg_create_object_relationship", {
    source: "default",
    table: table("order_items"),
    name: "order",
    using: { foreign_key_constraint_on: ["order_id"] },
  });
  await meta("rel order_items.product", "pg_create_object_relationship", {
    source: "default",
    table: table("order_items"),
    name: "product",
    using: { foreign_key_constraint_on: ["product_id"] },
  });

  // 3) Permisos
  const productColumns = [
    "id", "number", "category", "name_es", "name_en", "name_pt",
    "description_es", "description_en", "description_pt", "ingredients",
    "allergens", "price", "in_stock", "is_new", "sort_order", "created_at",
    "updated_at",
  ];
  const productWritable = productColumns.filter(
    (c) => !["id", "created_at", "updated_at"].includes(c),
  );
  const orderColumns = [
    "id", "order_number", "order_code", "user_id", "customer_name",
    "customer_phone", "pickup_type", "payment_method", "notes", "status",
    "total", "items_count", "seen_at", "status_changed_at", "created_at",
    "updated_at",
  ];
  const itemColumns = [
    "id", "order_id", "product_id", "product_number", "product_name",
    "unit_price", "quantity", "removed_ingredients", "notes", "created_at",
  ];
  const isMine = { user_id: { _eq: "X-Hasura-User-Id" } };

  // products: lectura pública; escritura solo dueño
  for (const role of ["public", "user"]) {
    await setPermission("select", "products", role, {
      columns: productColumns,
      filter: {},
      limit: 300,
    });
  }
  await setPermission("select", "products", "owner", {
    columns: productColumns,
    filter: {},
  });
  await setPermission("insert", "products", "owner", {
    columns: productWritable,
    check: {},
  });
  await setPermission("update", "products", "owner", {
    columns: productWritable,
    filter: {},
    check: {},
  });
  await setPermission("delete", "products", "owner", { filter: {} });

  // orders: el cliente crea y ve SOLO los suyos; el dueño ve todo y cambia estado
  await setPermission("insert", "orders", "user", {
    columns: ["customer_name", "customer_phone", "pickup_type", "payment_method", "notes"],
    set: { user_id: "X-Hasura-User-Id" },
    check: isMine,
  });
  await setPermission("select", "orders", "user", {
    columns: orderColumns,
    filter: isMine,
    limit: 100,
  });
  await setPermission("select", "orders", "owner", {
    columns: orderColumns,
    filter: {},
    allow_aggregations: true,
  });
  await setPermission("update", "orders", "owner", {
    columns: ["status", "seen_at"],
    filter: {},
    check: {},
  });

  // order_items: solo dentro de un pedido propio
  await setPermission("insert", "order_items", "user", {
    columns: ["order_id", "product_id", "quantity", "removed_ingredients", "notes"],
    check: { order: isMine },
  });
  await setPermission("select", "order_items", "user", {
    columns: itemColumns,
    filter: { order: isMine },
  });
  await setPermission("select", "order_items", "owner", {
    columns: itemColumns,
    filter: {},
    allow_aggregations: true,
  });

  // 4) Carta inicial
  const count = await runSql("SELECT count(*) FROM public.products;");
  const total = Number(count?.result?.[1]?.[0] ?? 0);
  if (total === 0) {
    const values = SEED_PRODUCTS.map((p) =>
      `(${p.number > 0 ? p.number : "NULL"}, ${sqlString(p.category)}, ${sqlString(p.nameEs)}, ${sqlString(p.nameEn)}, ${sqlString(p.namePt)}, ${sqlString(p.descriptionEs || "")}, ${sqlString(p.descriptionEn || "")}, ${sqlString(p.descriptionPt || "")}, ${sqlJson(p.ingredients)}, ${sqlJson(p.allergens)}, ${Number(p.price).toFixed(2)}, ${p.sortOrder})`,
    ).join(",\n");
    await runSql(
      `INSERT INTO public.products (number, category, name_es, name_en, name_pt, description_es, description_en, description_pt, ingredients, allergens, price, sort_order) VALUES\n${values};`,
    );
    console.log(`✓ Carta cargada (${SEED_PRODUCTS.length} productos)`);
  } else {
    console.log(`• La carta ya tiene ${total} productos (no se toca)`);
  }

  // 5) Dueño del local
  if (OWNER_EMAIL) {
    if (!/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(OWNER_EMAIL)) {
      throw new Error("OWNER_EMAIL no tiene un formato válido");
    }
    const res = await runSql(
      `WITH u AS (SELECT id FROM auth.users WHERE lower(email) = ${sqlString(OWNER_EMAIL)})
       , ins AS (INSERT INTO auth.user_roles (user_id, role)
                 SELECT id, 'owner' FROM u ON CONFLICT DO NOTHING RETURNING 1)
       UPDATE auth.users SET default_role = 'owner' WHERE id IN (SELECT id FROM u) RETURNING id;`,
    );
    const promoted = (res?.result?.length ?? 1) - 1;
    console.log(
      promoted > 0
        ? "✓ Cuenta del dueño con rol owner"
        : "• El dueño aún no se ha registrado en la app: regístrate y vuelve a ejecutar este paso",
    );
  }

  console.log("✅ Base de datos de Pub Rubio lista.");
}

main().catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});
