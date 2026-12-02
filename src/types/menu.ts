export type Locale = "es" | "en" | "pt";

export type AllergenId = "gluten" | "crustaceans" | "eggs" | "fish" | "dairy";

export type CategoryId =
  | "montados"
  | "pannini"
  | "hamburguesas"
  | "pizzas"
  | "acompanamientos";

export interface LocalizedText {
  es: string;
  en: string;
  pt: string;
}

export interface Product {
  id: string;
  number?: number | null;
  category: CategoryId;
  name: LocalizedText;
  description?: LocalizedText;
  ingredients: string[];
  allergens: AllergenId[];
  price: number;
  inStock: boolean;
  isNew: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productNumber?: number | null;
  productName: LocalizedText;
  unitPrice: number;
  quantity: number;
  removedIngredients: string[];
  notes: string;
}

export interface OrderItemSnapshot {
  productId: string;
  productNumber?: number | null;
  name: string;
  unitPrice: number;
  quantity: number;
  removedIngredients: string[];
  notes: string;
}

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type PickupType = "bar" | "takeaway";

export type PaymentMethod = "cash" | "card";

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone?: string;
  userId?: string;
  pickupType: PickupType;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItemSnapshot[];
  total: number;
  status: OrderStatus;
  itemsCount?: number;
  seenAt?: string | null;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}
