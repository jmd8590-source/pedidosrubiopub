-- =============================================================================
-- PUB RUBIO PEDIDOS — Esquema de base de datos (Nhost · PostgreSQL + Hasura)
-- Idempotente: se puede ejecutar varias veces sin romper nada.
--
-- Principios de seguridad:
--  * El cliente NUNCA decide precios ni totales: los triggers copian el precio
--    real del producto y recalculan el total del pedido en la propia BD.
--  * Un usuario solo puede crear pedidos a su nombre y en estado "pending".
--  * Límite anti-spam: máximo 5 pedidos por usuario cada 10 minutos.
--  * Los permisos por rol (public / user / owner) se definen en Hasura
--    (ver scripts/nhost-setup.mjs).
-- =============================================================================

-- gen_random_uuid() forma parte del núcleo de PostgreSQL 13+.

-- -----------------------------------------------------------------------------
-- Utilidad: updated_at automático
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- PRODUCTS — Carta
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number          integer CHECK (number IS NULL OR number BETWEEN 1 AND 999),
  category        text NOT NULL CHECK (category IN ('montados','pannini','hamburguesas','pizzas','acompanamientos')),
  name_es         text NOT NULL CHECK (char_length(name_es) BETWEEN 2 AND 140),
  name_en         text NOT NULL CHECK (char_length(name_en) BETWEEN 2 AND 140),
  name_pt         text NOT NULL CHECK (char_length(name_pt) BETWEEN 2 AND 140),
  description_es  text NOT NULL DEFAULT '' CHECK (char_length(description_es) <= 300),
  description_en  text NOT NULL DEFAULT '' CHECK (char_length(description_en) <= 300),
  description_pt  text NOT NULL DEFAULT '' CHECK (char_length(description_pt) <= 300),
  ingredients     jsonb NOT NULL DEFAULT '[]'::jsonb
                  CHECK (jsonb_typeof(ingredients) = 'array' AND jsonb_array_length(ingredients) <= 20),
  allergens       jsonb NOT NULL DEFAULT '[]'::jsonb
                  CHECK (jsonb_typeof(allergens) = 'array'
                         AND allergens <@ '["gluten","crustaceans","eggs","fish","dairy"]'::jsonb),
  price           numeric(8,2) NOT NULL CHECK (price > 0 AND price <= 500),
  in_stock        boolean NOT NULL DEFAULT true,
  is_new          boolean NOT NULL DEFAULT false,
  sort_order      integer NOT NULL DEFAULT 999 CHECK (sort_order BETWEEN 0 AND 9999),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_sort_idx ON public.products (category, sort_order);

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- ORDERS — Pedidos
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number    bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  order_code      text NOT NULL DEFAULT '' ,
  user_id         uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name   text NOT NULL CHECK (char_length(btrim(customer_name)) BETWEEN 2 AND 80),
  customer_phone  text NOT NULL DEFAULT '' CHECK (customer_phone ~ '^[0-9+() .-]{0,25}$'),
  pickup_type     text NOT NULL CHECK (pickup_type IN ('bar','takeaway')),
  payment_method  text NOT NULL CHECK (payment_method IN ('cash','card')),
  notes           text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 250),
  status          text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','preparing','ready','completed','cancelled')),
  total           numeric(10,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  items_count     integer NOT NULL DEFAULT 0 CHECK (items_count >= 0),
  seen_at         timestamptz,          -- cuándo el dueño vio/aceptó el aviso
  status_changed_at timestamptz NOT NULL DEFAULT now(),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS orders_order_code_key ON public.orders (order_code);
CREATE INDEX IF NOT EXISTS orders_user_created_idx ON public.orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_created_idx ON public.orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_created_idx ON public.orders (created_at DESC);

-- Antes de insertar: código legible, estado forzado y límite anti-spam
CREATE OR REPLACE FUNCTION public.orders_before_insert()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  recent_count integer;
BEGIN
  IF NEW.user_id IS NULL THEN
    RAISE EXCEPTION 'LOGIN_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO recent_count
    FROM public.orders
   WHERE user_id = NEW.user_id
     AND created_at > now() - interval '10 minutes';
  IF recent_count >= 5 THEN
    RAISE EXCEPTION 'RATE_LIMIT' USING ERRCODE = 'P0001';
  END IF;

  NEW.order_code        := 'PR-' || lpad(NEW.order_number::text, 4, '0');
  NEW.customer_name     := btrim(regexp_replace(NEW.customer_name, '[<>]', '', 'g'));
  NEW.notes             := btrim(regexp_replace(NEW.notes, '[<>]', '', 'g'));
  NEW.status            := 'pending';
  NEW.total             := 0;
  NEW.items_count       := 0;
  NEW.seen_at           := NULL;
  NEW.created_at        := now();
  NEW.status_changed_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_before_insert ON public.orders;
CREATE TRIGGER orders_before_insert
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.orders_before_insert();

CREATE OR REPLACE FUNCTION public.orders_before_update()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.status_changed_at := now();
    -- Cualquier cambio de estado implica que el dueño ya ha visto el pedido
    IF NEW.seen_at IS NULL THEN
      NEW.seen_at := now();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_before_update ON public.orders;
CREATE TRIGGER orders_before_update
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.orders_before_update();

-- -----------------------------------------------------------------------------
-- ORDER_ITEMS — Líneas del pedido (snapshot del producto en el momento)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id          uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_number      integer,
  product_name        text NOT NULL DEFAULT '',
  unit_price          numeric(8,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  quantity            integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  removed_ingredients jsonb NOT NULL DEFAULT '[]'::jsonb
                      CHECK (jsonb_typeof(removed_ingredients) = 'array'
                             AND jsonb_array_length(removed_ingredients) <= 20),
  notes               text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 160),
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_items_order_idx ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS order_items_product_idx ON public.order_items (product_id);

-- Antes de insertar una línea: precio y nombre REALES desde products
CREATE OR REPLACE FUNCTION public.order_items_before_insert()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  p public.products%ROWTYPE;
  o public.orders%ROWTYPE;
  lines integer;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = NEW.order_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;
  -- Solo se pueden añadir líneas a un pedido recién creado y pendiente
  IF o.status <> 'pending' OR o.created_at < now() - interval '2 minutes' THEN
    RAISE EXCEPTION 'ORDER_LOCKED' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO lines FROM public.order_items WHERE order_id = NEW.order_id;
  IF lines >= 40 THEN
    RAISE EXCEPTION 'TOO_MANY_LINES' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO p FROM public.products WHERE id = NEW.product_id;
  IF NOT FOUND OR NOT p.in_stock THEN
    RAISE EXCEPTION 'PRODUCT_UNAVAILABLE' USING ERRCODE = 'P0001';
  END IF;

  NEW.unit_price     := p.price;
  NEW.product_name   := p.name_es;
  NEW.product_number := p.number;
  NEW.notes          := btrim(regexp_replace(NEW.notes, '[<>]', '', 'g'));
  -- Solo se pueden quitar ingredientes que el plato realmente lleva
  NEW.removed_ingredients := COALESCE((
    SELECT jsonb_agg(DISTINCT r.value)
      FROM jsonb_array_elements_text(NEW.removed_ingredients) AS r(value)
     WHERE p.ingredients ? r.value
  ), '[]'::jsonb);
  NEW.created_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS order_items_before_insert ON public.order_items;
CREATE TRIGGER order_items_before_insert
  BEFORE INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.order_items_before_insert();

-- Después de cambiar líneas: recalcular total y nº de artículos
CREATE OR REPLACE FUNCTION public.order_items_recalc_total()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  target uuid := COALESCE(NEW.order_id, OLD.order_id);
BEGIN
  UPDATE public.orders o
     SET total       = COALESCE(s.total, 0),
         items_count = COALESCE(s.qty, 0)
    FROM (
      SELECT sum(unit_price * quantity) AS total, sum(quantity) AS qty
        FROM public.order_items WHERE order_id = target
    ) s
   WHERE o.id = target;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS order_items_recalc_total ON public.order_items;
CREATE TRIGGER order_items_recalc_total
  AFTER INSERT OR UPDATE OR DELETE ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.order_items_recalc_total();

-- -----------------------------------------------------------------------------
-- Rol "owner" (dueño del local) para Hasura / Nhost Auth
-- -----------------------------------------------------------------------------
INSERT INTO auth.roles (role) VALUES ('owner') ON CONFLICT DO NOTHING;
