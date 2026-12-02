import { z } from "zod";

export function sanitizeText(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const allergenSchema = z.enum([
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "dairy",
]);

export const categorySchema = z.enum([
  "montados",
  "pannini",
  "hamburguesas",
  "pizzas",
  "acompanamientos",
]);

export const productInputSchema = z.object({
  number: z.number().int().min(1).max(999).nullable().optional(),
  category: categorySchema,
  name: z.object({
    es: z.string().min(2).max(120).transform(sanitizeText),
    en: z.string().min(2).max(120).transform(sanitizeText),
    pt: z.string().min(2).max(120).transform(sanitizeText),
  }),
  description: z
    .object({
      es: z.string().max(260).transform(sanitizeText),
      en: z.string().max(260).transform(sanitizeText),
      pt: z.string().max(260).transform(sanitizeText),
    })
    .optional(),
  ingredients: z
    .array(z.string().min(1).max(60).transform(sanitizeText))
    .min(1)
    .max(20),
  allergens: z.array(allergenSchema).max(5),
  price: z.number().min(0.1).max(500),
  inStock: z.boolean(),
  isNew: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const orderInputSchema = z.object({
  customerName: z.string().min(2).max(80).transform(sanitizeText),
  customerPhone: z
    .string()
    .max(25)
    .transform((v) => sanitizeText(v))
    .optional(),
  pickupType: z.enum(["bar", "takeaway"]),
  paymentMethod: z.enum(["cash", "card"]),
  notes: z
    .string()
    .max(250)
    .transform((v) => sanitizeText(v))
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        productNumber: z.number().int().nullable().optional(),
        name: z.string().min(1).max(140).transform(sanitizeText),
        unitPrice: z.number().min(0.1),
        quantity: z.number().int().min(1).max(50),
        removedIngredients: z.array(z.string().max(60)).max(20),
        notes: z.string().max(160).transform(sanitizeText),
      })
    )
    .min(1),
});

export const authCredentialsSchema = z.object({
  email: z.string().email().max(120).transform((v) => v.trim().toLowerCase()),
  password: z.string().min(9).max(100),
  name: z
    .string()
    .min(2)
    .max(80)
    .transform(sanitizeText)
    .optional(),
});
