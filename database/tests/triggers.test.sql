-- Pruebas de seguridad de la base de datos (se ejecutan en CI con PostgreSQL vacío).
\set ON_ERROR_STOP on
CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE IF NOT EXISTS auth.roles (role text PRIMARY KEY);
CREATE TABLE IF NOT EXISTS auth.users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text, default_role text DEFAULT 'user');
\i database/migrations/001_init.sql
\i database/migrations/001_init.sql

DO $$
DECLARE
  uid uuid := gen_random_uuid();
  pid uuid;
  sold uuid;
  oid uuid;
  o public.orders%ROWTYPE;
  it public.order_items%ROWTYPE;
  failed boolean;
BEGIN
  INSERT INTO auth.users (id, email) VALUES (uid, 'cliente@test.es');
  INSERT INTO public.products (name_es, name_en, name_pt, category, price, ingredients)
    VALUES ('Montado', 'Sandwich', 'Sandes', 'montados', 3.50, '["Lomo","Queso"]') RETURNING id INTO pid;
  INSERT INTO public.products (name_es, name_en, name_pt, category, price, in_stock)
    VALUES ('Agotado', 'Sold out', 'Esgotado', 'pizzas', 9, false) RETURNING id INTO sold;

  -- 1) El cliente no puede fijar estado, total ni precio
  INSERT INTO public.orders (user_id, customer_name, pickup_type, payment_method, status, total)
    VALUES (uid, 'Ana', 'bar', 'cash', 'completed', 0.01) RETURNING id INTO oid;
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, removed_ingredients)
    VALUES (oid, pid, 2, 0.01, '["Queso","Oro"]');
  SELECT * INTO o FROM public.orders WHERE id = oid;
  SELECT * INTO it FROM public.order_items WHERE order_id = oid;
  ASSERT o.status = 'pending', 'el estado debe forzarse a pending';
  ASSERT o.total = 7.00, format('total esperado 7.00, obtenido %s', o.total);
  ASSERT o.items_count = 2, 'items_count incorrecto';
  ASSERT o.order_code LIKE 'PR-%', 'falta el código de pedido';
  ASSERT it.unit_price = 3.50, 'el precio debe salir de products';
  ASSERT it.removed_ingredients = '["Queso"]'::jsonb, 'solo se pueden quitar ingredientes reales';

  -- 2) Producto agotado
  failed := false;
  BEGIN
    INSERT INTO public.order_items (order_id, product_id, quantity) VALUES (oid, sold, 1);
  EXCEPTION WHEN raise_exception THEN failed := true;
  END;
  ASSERT failed, 'debe rechazar productos agotados';

  -- 3) Pedido sin usuario
  failed := false;
  BEGIN
    INSERT INTO public.orders (customer_name, pickup_type, payment_method) VALUES ('Anon', 'bar', 'cash');
  EXCEPTION WHEN raise_exception THEN failed := true;
  END;
  ASSERT failed, 'debe exigir usuario';

  -- 4) Límite anti-spam (5 pedidos / 10 min)
  FOR i IN 1..4 LOOP
    INSERT INTO public.orders (user_id, customer_name, pickup_type, payment_method) VALUES (uid, 'Ana', 'bar', 'cash');
  END LOOP;
  failed := false;
  BEGIN
    INSERT INTO public.orders (user_id, customer_name, pickup_type, payment_method) VALUES (uid, 'Ana', 'bar', 'cash');
  EXCEPTION WHEN raise_exception THEN failed := true;
  END;
  ASSERT failed, 'debe limitar el spam de pedidos';

  -- 5) Cambiar estado marca el pedido como visto
  UPDATE public.orders SET status = 'preparing' WHERE id = oid;
  SELECT * INTO o FROM public.orders WHERE id = oid;
  ASSERT o.seen_at IS NOT NULL, 'cambiar el estado debe marcar seen_at';

  -- 6) No se pueden añadir líneas a un pedido ya en cocina
  failed := false;
  BEGIN
    INSERT INTO public.order_items (order_id, product_id, quantity) VALUES (oid, pid, 1);
  EXCEPTION WHEN raise_exception THEN failed := true;
  END;
  ASSERT failed, 'el pedido debe quedar bloqueado tras aceptarse';

  -- 7) Alérgenos fuera de la lista
  failed := false;
  BEGIN
    INSERT INTO public.products (name_es, name_en, name_pt, category, price, allergens)
      VALUES ('X1', 'X1', 'X1', 'pizzas', 1, '["plutonio"]');
  EXCEPTION WHEN check_violation THEN failed := true;
  END;
  ASSERT failed, 'debe rechazar alérgenos desconocidos';

  RAISE NOTICE 'OK: todas las pruebas de la base de datos pasan';
END;
$$;
