import { test } from "node:test";
import assert from "node:assert/strict";
import { orderInputSchema, productInputSchema, sanitizeText, authCredentialsSchema } from "../src/lib/validation.ts";
import { fillTemplate, EXTRA_TRANSLATIONS } from "../src/i18n/extra.ts";

test("sanitizeText elimina etiquetas y espacios sobrantes", () => {
  assert.equal(sanitizeText("  <script>hola</script>   mundo "), "scripthola/script mundo");
});

test("un pedido sin platos no es válido", () => {
  const r = orderInputSchema.safeParse({ customerName: "Ana", pickupType: "bar", paymentMethod: "cash", items: [] });
  assert.equal(r.success, false);
});

test("un pedido con cantidad desorbitada no es válido", () => {
  const r = orderInputSchema.safeParse({
    customerName: "Ana",
    pickupType: "bar",
    paymentMethod: "cash",
    items: [{ productId: "x", name: "Montado", unitPrice: 3.5, quantity: 999, removedIngredients: [], notes: "" }],
  });
  assert.equal(r.success, false);
});

test("producto con alérgeno desconocido es rechazado", () => {
  const r = productInputSchema.safeParse({
    category: "pizzas",
    name: { es: "Pizza", en: "Pizza", pt: "Pizza" },
    ingredients: ["Queso"],
    allergens: ["veneno"],
    price: 9,
    inStock: true,
    isNew: false,
  });
  assert.equal(r.success, false);
});

test("la contraseña de registro exige al menos 9 caracteres", () => {
  assert.equal(authCredentialsSchema.safeParse({ email: "a@b.es", password: "12345678" }).success, false);
  assert.equal(authCredentialsSchema.safeParse({ email: "a@b.es", password: "123456789" }).success, true);
});

test("fillTemplate sustituye variables", () => {
  assert.equal(fillTemplate("Paso {n} de {total}", { n: 2, total: 5 }), "Paso 2 de 5");
});

test("los tres idiomas tienen los mismos pasos del tour", () => {
  const { es, en, pt } = EXTRA_TRANSLATIONS;
  for (const key of ["homeSteps", "adminSteps"] as const) {
    const targets = es.tour[key].map((s) => s.target).join();
    assert.equal(en.tour[key].map((s) => s.target).join(), targets);
    assert.equal(pt.tour[key].map((s) => s.target).join(), targets);
  }
});
