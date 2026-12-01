/**
 * Script automático de inicialización de Appwrite para el proyecto "rubiopubpedidos".
 * Crea la base de datos, las colecciones ("products" y "orders"), atributos, permisos
 * y carga los 38 productos oficiales de la carta de PUB RUBIO (Desde 1987).
 *
 * Uso:
 *   1. Crea un proyecto en Appwrite Cloud llamado "rubiopubpedidos".
 *   2. Copia .env.example a .env.local y rellena NEXT_PUBLIC_APPWRITE_PROJECT_ID y APPWRITE_API_KEY.
 *   3. Ejecuta: npm run setup:appwrite
 */
import "dotenv/config";
import { Client, Databases, ID, Permission, Role } from "node-appwrite";

const ENDPOINT =
  process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1";
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const API_KEY = process.env.APPWRITE_API_KEY;
const DATABASE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "rubiopubpedidos_db";
const PRODUCTS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_PRODUCTS_COLLECTION_ID || "products";
const ORDERS_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_ORDERS_COLLECTION_ID || "orders";

if (!PROJECT_ID || !API_KEY) {
  console.error(
    "❌ Faltan NEXT_PUBLIC_APPWRITE_PROJECT_ID o APPWRITE_API_KEY en .env.local"
  );
  process.exit(1);
}

const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID)
  .setKey(API_KEY);

const databases = new Databases(client);

async function safeRun(label, fn) {
  try {
    await fn();
    console.log(`✓ ${label}`);
  } catch (err) {
    if (err?.code === 409) {
      console.log(`• ${label} (ya existía)`);
    } else {
      console.error(`✗ Error en ${label}:`, err?.message || err);
      throw err;
    }
  }
}

const SEED_PRODUCTS = [
  { number: 1, category: "montados", nameEs: "Pollo, lechuga, queso y mahonesa", nameEn: "Chicken, lettuce, cheese & mayonnaise", namePt: "Frango, alface, queijo e maionese", ingredients: ["Pollo", "Lechuga", "Queso", "Mahonesa"], allergens: ["gluten", "dairy", "eggs"], price: 3.5, sortOrder: 1 },
  { number: 2, category: "montados", nameEs: "Chorizo picante", nameEn: "Spicy chorizo", namePt: "Chouriço picante", ingredients: ["Chorizo picante"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 2 },
  { number: 3, category: "montados", nameEs: "Langostino y ali-oli", nameEn: "King prawn & ali-oli", namePt: "Camarão e ali-oli", ingredients: ["Langostino", "Ali-oli"], allergens: ["gluten", "eggs", "dairy", "crustaceans"], price: 4.0, sortOrder: 3 },
  { number: 4, category: "montados", nameEs: "Lomo, tomate natural y salsa verde", nameEn: "Pork loin, fresh tomato & green sauce", namePt: "Lombo, tomate natural e molho verde", ingredients: ["Lomo", "Tomate natural", "Salsa verde"], allergens: ["gluten"], price: 3.5, sortOrder: 4 },
  { number: 5, category: "montados", nameEs: "Bacón, queso y tomate natural", nameEn: "Bacon, cheese & fresh tomato", namePt: "Bacon, queijo e tomate natural", ingredients: ["Bacón", "Queso", "Tomate natural"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 5 },
  { number: 6, category: "montados", nameEs: "Melva, pimiento rojo y mahonesa", nameEn: "Frigate tuna, roasted red pepper & mayonnaise", namePt: "Melva, pimento vermelho e maionese", ingredients: ["Melva", "Pimiento rojo", "Mahonesa"], allergens: ["gluten", "eggs", "fish"], price: 4.0, sortOrder: 6 },
  { number: 7, category: "montados", nameEs: "Lomo y jamón", nameEn: "Pork loin & cured ham", namePt: "Lombo e presunto", ingredients: ["Lomo", "Jamón serrano"], allergens: ["gluten"], price: 3.5, sortOrder: 7 },
  { number: 8, category: "montados", nameEs: "Lomo, bacón, queso y mahonesa", nameEn: "Pork loin, bacon, cheese & mayonnaise", namePt: "Lombo, bacon, queijo e maionese", ingredients: ["Lomo", "Bacón", "Queso", "Mahonesa"], allergens: ["gluten", "dairy", "eggs"], price: 3.5, sortOrder: 8 },
  { number: 9, category: "montados", nameEs: "Atún, lechuga y ali-oli", nameEn: "Tuna, lettuce & ali-oli", namePt: "Atum, alface e ali-oli", ingredients: ["Atún", "Lechuga", "Ali-oli"], allergens: ["gluten", "eggs", "fish"], price: 3.5, sortOrder: 9 },
  { number: 13, category: "montados", nameEs: "Tortilla con queso y chorizo picante", nameEn: "Spanish omelette with cheese & spicy chorizo", namePt: "Tortilha com queijo e chouriço picante", ingredients: ["Tortilla de patatas", "Queso", "Chorizo picante"], allergens: ["gluten", "dairy", "eggs"], price: 3.5, sortOrder: 10 },
  { number: 14, category: "montados", nameEs: "Lomo, queso, jamón y mojo picón", nameEn: "Pork loin, cheese, ham & mojo picón sauce", namePt: "Lombo, queijo, presunto e molho mojo picón", ingredients: ["Lomo", "Queso", "Jamón serrano", "Mojo picón"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 11 },
  { number: 15, category: "montados", nameEs: "Tortilla de patatas y bacón", nameEn: "Spanish potato omelette & bacon", namePt: "Tortilha de batata e bacon", ingredients: ["Tortilla de patatas", "Bacón"], allergens: ["gluten", "eggs"], price: 3.5, sortOrder: 12 },
  { number: 16, category: "montados", nameEs: "Perrito caliente", nameEn: "Hot dog", namePt: "Cachorro-quente", ingredients: ["Salchicha", "Pan de perrito"], allergens: ["gluten", "dairy"], price: 2.5, sortOrder: 13 },
  { number: 17, category: "montados", nameEs: "Huevo con chorizo", nameEn: "Fried egg & chorizo", namePt: "Ovo com chouriço", ingredients: ["Huevo a la plancha", "Chorizo"], allergens: ["gluten", "eggs"], price: 3.5, sortOrder: 14 },
  { number: 26, category: "montados", nameEs: "Especial lomo, huevo y tomate", nameEn: "Special pork loin, fried egg & tomato", namePt: "Especial lombo, ovo e tomate", ingredients: ["Lomo", "Huevo a la plancha", "Tomate natural"], allergens: ["gluten", "eggs"], price: 4.5, sortOrder: 15 },
  { number: 30, category: "montados", nameEs: "Anchoa, tomate y queso fresco", nameEn: "Anchovy, tomato & fresh cheese", namePt: "Anchova, tomate e queijo fresco", ingredients: ["Anchoa", "Tomate natural", "Queso fresco"], allergens: ["gluten", "dairy", "fish"], price: 4.0, sortOrder: 16 },
  { number: 31, category: "montados", nameEs: "Kebab, patatas fritas y salsa de yogur", nameEn: "Kebab, french fries & yogurt sauce", namePt: "Kebab, batatas fritas e molho de iogurte", ingredients: ["Kebab", "Patatas fritas", "Salsa de yogur"], allergens: ["gluten", "dairy"], price: 4.0, sortOrder: 17 },
  { number: 34, category: "montados", nameEs: "Calamares y ali-oli", nameEn: "Fried calamari & ali-oli", namePt: "Lulas fritas e ali-oli", ingredients: ["Calamares", "Ali-oli"], allergens: ["gluten", "eggs", "crustaceans"], price: 4.0, sortOrder: 18 },
  { number: 10, category: "pannini", nameEs: "Pannini clásico", nameEn: "Classic Pannini", namePt: "Pannini clássico", descriptionEs: "Salsa de tomate, jamón york y queso rallado", descriptionEn: "Tomato sauce, cooked ham & grated cheese", descriptionPt: "Molho de tomate, fiambre e queijo ralado", ingredients: ["Salsa de tomate", "Jamón york", "Queso rallado"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 19 },
  { number: 11, category: "pannini", nameEs: "Pannini de atún", nameEn: "Tuna Pannini", namePt: "Pannini de atum", ingredients: ["Salsa de tomate", "Atún", "Queso rallado"], allergens: ["gluten", "eggs", "fish"], price: 3.5, sortOrder: 20 },
  { number: 12, category: "pannini", nameEs: "Pannini de jamón", nameEn: "Cured Ham Pannini", namePt: "Pannini de presunto", ingredients: ["Salsa de tomate", "Jamón serrano", "Queso rallado"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 21 },
  { number: 27, category: "pannini", nameEs: "Pannini de peperoni", nameEn: "Pepperoni Pannini", namePt: "Pannini de pepperoni", ingredients: ["Salsa de tomate", "Peperoni", "Queso rallado"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 22 },
  { number: 28, category: "pannini", nameEs: "Pollo a la pizza", nameEn: "Pizza-Style Chicken Pannini", namePt: "Frango à pizza", descriptionEs: "Pollo, tomate y mozzarella", descriptionEn: "Chicken, tomato & mozzarella", descriptionPt: "Frango, tomate e mozzarella", ingredients: ["Pollo", "Tomate", "Mozzarella"], allergens: ["gluten", "dairy"], price: 4.5, sortOrder: 23 },
  { number: 29, category: "pannini", nameEs: "Panini de kebab", nameEn: "Kebab Pannini", namePt: "Panini de kebab", descriptionEs: "Salsa de tomate, kebab y salsa de yogur", descriptionEn: "Tomato sauce, kebab & yogurt sauce", descriptionPt: "Molho de tomate, kebab e molho de iogurte", ingredients: ["Salsa de tomate", "Kebab", "Salsa de yogur"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 24 },
  { number: 18, category: "hamburguesas", nameEs: "Hamburguesa simple", nameEn: "Simple Iberian Burger", namePt: "Hambúrguer simples", descriptionEs: "Carne ibérica y queso", descriptionEn: "Iberian pork burger & cheese", descriptionPt: "Carne ibérica e queijo", ingredients: ["Carne ibérica", "Queso"], allergens: ["gluten", "dairy"], price: 3.5, sortOrder: 25 },
  { number: 19, category: "hamburguesas", nameEs: "Hamburguesa completa", nameEn: "Complete Iberian Burger", namePt: "Hambúrguer completo", descriptionEs: "Carne ibérica, lechuga, bacón, queso, tomate y cebolla", descriptionEn: "Iberian pork burger, lettuce, bacon, cheese, tomato & onion", descriptionPt: "Carne ibérica, alface, bacon, queijo, tomate e cebola", ingredients: ["Carne ibérica", "Lechuga", "Bacón", "Queso", "Tomate natural", "Cebolla"], allergens: ["gluten", "dairy"], price: 4.0, sortOrder: 26 },
  { number: 20, category: "hamburguesas", nameEs: "Hamburguesa especial", nameEn: "Special Iberian Burger", namePt: "Hambúrguer especial", descriptionEs: "Carne ibérica, lechuga, tomate natural, cebolla, queso, bacón y huevo a la plancha", descriptionEn: "Iberian pork burger, lettuce, fresh tomato, onion, cheese, bacon & fried egg", descriptionPt: "Carne ibérica, alface, tomate natural, cebola, queijo, bacon e ovo na chapa", ingredients: ["Carne ibérica", "Lechuga", "Tomate natural", "Cebolla", "Queso", "Bacón", "Huevo a la plancha"], allergens: ["gluten", "eggs", "dairy"], price: 4.5, sortOrder: 27 },
  { number: 21, category: "pizzas", nameEs: "Pizza jamón serrano y queso", nameEn: "Serrano Ham & Cheese Pizza", namePt: "Pizza presunto e queijo", descriptionEs: "Salsa de tomate, jamón serrano y queso", descriptionEn: "Tomato sauce, Serrano ham & cheese", descriptionPt: "Molho de tomate, presunto e queijo", ingredients: ["Salsa de tomate", "Jamón serrano", "Queso"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 28 },
  { number: 22, category: "pizzas", nameEs: "Pizza jamón york y salchichas", nameEn: "Ham & Sausages Pizza", namePt: "Pizza fiambre e salsichas", descriptionEs: "Salsa de tomate, jamón york, salchichas y queso rallado", descriptionEn: "Tomato sauce, cooked ham, sausages & grated cheese", descriptionPt: "Molho de tomate, fiambre, salsichas e queijo ralado", ingredients: ["Salsa de tomate", "Jamón york", "Salchichas", "Queso rallado"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 29 },
  { number: 23, category: "pizzas", nameEs: "Pizza atún y bacón", nameEn: "Tuna & Bacon Pizza", namePt: "Pizza atum e bacon", descriptionEs: "Salsa de tomate, atún, bacón y queso rallado", descriptionEn: "Tomato sauce, tuna, bacon & grated cheese", descriptionPt: "Molho de tomate, atum, bacon e queijo ralado", ingredients: ["Salsa de tomate", "Atún", "Bacón", "Queso rallado"], allergens: ["gluten", "dairy", "fish"], price: 9.0, sortOrder: 30 },
  { number: 24, category: "pizzas", nameEs: "Pizza prueba de chorizo picante", nameEn: "Spicy Chorizo & Bacon Pizza", namePt: "Pizza chouriço picante e bacon", descriptionEs: "Salsa de tomate, cebolla, bacón, prueba de chorizo picante y queso rallado", descriptionEn: "Tomato sauce, onion, bacon, spicy chorizo mince & grated cheese", descriptionPt: "Molho de tomate, cebola, bacon, chouriço picante e queijo ralado", ingredients: ["Salsa de tomate", "Cebolla", "Bacón", "Prueba de chorizo picante", "Queso rallado"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 31 },
  { number: 25, category: "pizzas", nameEs: "Especial de la casa", nameEn: "House Special Pizza", namePt: "Especial da casa", descriptionEs: "Receta secreta de Pub Rubio desde 1987", descriptionEn: "Pub Rubio's signature house recipe since 1987", descriptionPt: "Receita especial do Pub Rubio desde 1987", ingredients: ["Salsa de tomate", "Queso rallado", "Huevo", "Ingredientes de la casa"], allergens: ["gluten", "eggs", "dairy"], price: 9.0, sortOrder: 32 },
  { number: 32, category: "pizzas", nameEs: "Pizza kebab y salsa de yogur", nameEn: "Kebab & Yogurt Sauce Pizza", namePt: "Pizza kebab e molho de iogurte", descriptionEs: "Salsa de tomate, queso, kebab y salsa de yogur", descriptionEn: "Tomato sauce, cheese, kebab & yogurt sauce", descriptionPt: "Molho de tomate, queijo, kebab e molho de iogurte", ingredients: ["Salsa de tomate", "Queso", "Kebab", "Salsa de yogur"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 33 },
  { number: 33, category: "pizzas", nameEs: "Pizza 4 quesos", nameEn: "Four Cheese Pizza", namePt: "Pizza 4 queijos", descriptionEs: "Salsa de tomate y salsa de 4 quesos", descriptionEn: "Tomato sauce & four-cheese blend", descriptionPt: "Molho de tomate e molho de 4 queijos", ingredients: ["Salsa de tomate", "Salsa de 4 quesos"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 34 },
  { number: 35, category: "pizzas", nameEs: "Pizza york, bacón y pollo", nameEn: "Ham, Bacon & Chicken Pizza", namePt: "Pizza fiambre, bacon e frango", descriptionEs: "Salsa de tomate, queso, jamón york, bacón y pollo", descriptionEn: "Tomato sauce, cheese, cooked ham, bacon & chicken", descriptionPt: "Molho de tomate, queijo, fiambre, bacon e frango", ingredients: ["Salsa de tomate", "Queso", "Jamón york", "Bacón", "Pollo"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 35 },
  { number: 36, category: "pizzas", nameEs: "Pizza peperoni", nameEn: "Pepperoni Pizza", namePt: "Pizza pepperoni", descriptionEs: "Salsa de tomate, queso y peperoni", descriptionEn: "Tomato sauce, cheese & pepperoni", descriptionPt: "Molho de tomate, queijo e pepperoni", ingredients: ["Salsa de tomate", "Queso", "Peperoni"], allergens: ["gluten", "dairy"], price: 9.0, sortOrder: 36 },
  { number: 0, category: "acompanamientos", nameEs: "Patatas fritas", nameEn: "French fries", namePt: "Batatas fritas", ingredients: ["Patatas fritas"], allergens: ["gluten", "dairy"], price: 2.0, sortOrder: 37 },
  { number: 0, category: "acompanamientos", nameEs: "Salchipapas", nameEn: "Loaded Fries with Sausages", namePt: "Salchipapas", ingredients: ["Patatas fritas", "Salchichas"], allergens: ["gluten", "dairy"], price: 2.5, sortOrder: 38 },
];

async function main() {
  console.log("🚀 Inicializando proyecto Appwrite: rubiopubpedidos...");

  await safeRun("Base de datos rubiopubpedidos_db", () =>
    databases.create(DATABASE_ID, "Pub Rubio Pedidos DB")
  );

  await safeRun("Colección products", () =>
    databases.createCollection(
      DATABASE_ID,
      PRODUCTS_COLLECTION_ID,
      "Products",
      [
        Permission.read(Role.any()),
        Permission.create(Role.label("admin")),
        Permission.update(Role.label("admin")),
        Permission.delete(Role.label("admin")),
      ]
    )
  );

  await safeRun("Atributos de products", async () => {
    const attrs = [
      () => databases.createIntegerAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "number", false, 0, 999, 0),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "category", 32, true),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "nameEs", 140, true),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "nameEn", 140, true),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "namePt", 140, true),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "descriptionEs", 300, false, ""),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "descriptionEn", 300, false, ""),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "descriptionPt", 300, false, ""),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "ingredients", 80, false, undefined, true),
      () => databases.createStringAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "allergens", 32, false, undefined, true),
      () => databases.createFloatAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "price", true, 0, 500),
      () => databases.createBooleanAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "inStock", false, true),
      () => databases.createBooleanAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "isNew", false, false),
      () => databases.createIntegerAttribute(DATABASE_ID, PRODUCTS_COLLECTION_ID, "sortOrder", false, 0, 9999, 999),
    ];
    for (const createAttr of attrs) {
      try {
        await createAttr();
      } catch (e) {
        if (e?.code !== 409) throw e;
      }
    }
  });

  await safeRun("Colección orders", () =>
    databases.createCollection(
      DATABASE_ID,
      ORDERS_COLLECTION_ID,
      "Orders",
      [
        Permission.create(Role.any()),
        Permission.read(Role.label("admin")),
        Permission.read(Role.users()),
        Permission.update(Role.label("admin")),
        Permission.delete(Role.label("admin")),
      ]
    )
  );

  await safeRun("Atributos de orders", async () => {
    const attrs = [
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "orderCode", 24, true),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "customerName", 100, true),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "customerPhone", 32, false, ""),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "userId", 64, false, "guest"),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "pickupType", 24, true),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "paymentMethod", 24, true),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "notes", 300, false, ""),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "itemsJson", 16000, true),
      () => databases.createFloatAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "total", true, 0, 100000),
      () => databases.createStringAttribute(DATABASE_ID, ORDERS_COLLECTION_ID, "status", 24, false, "pending"),
    ];
    for (const createAttr of attrs) {
      try {
        await createAttr();
      } catch (e) {
        if (e?.code !== 409) throw e;
      }
    }
  });

  console.log("⏳ Esperando 4s a que Appwrite indexe los atributos...");
  await new Promise((r) => setTimeout(r, 4000));

  const existing = await databases.listDocuments(DATABASE_ID, PRODUCTS_COLLECTION_ID);
  if (existing.total === 0) {
    console.log("🍽️  Cargando los 38 productos de la carta oficial de Pub Rubio...");
    for (const item of SEED_PRODUCTS) {
      await databases.createDocument(
        DATABASE_ID,
        PRODUCTS_COLLECTION_ID,
        ID.unique(),
        {
          descriptionEs: "",
          descriptionEn: "",
          descriptionPt: "",
          inStock: true,
          isNew: false,
          ...item,
        }
      );
    }
    console.log("✓ Carta cargada correctamente (38 productos).");
  } else {
    console.log(`• La colección products ya tiene ${existing.total} documentos.`);
  }

  console.log("✅ Proyecto rubiopubpedidos listo para producción.");
}

main().catch((err) => {
  console.error("❌ Error ejecutando setup:appwrite:", err);
  process.exit(1);
});
