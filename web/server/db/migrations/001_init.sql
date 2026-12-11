-- Website GĐ1: sản phẩm, đơn hàng, yêu cầu báo giá/gọi lại, khiếu nại, chuyển hướng 301.
-- Tiền lưu bằng số nguyên đồng (bigint), đã gồm VAT.
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE OR REPLACE FUNCTION unaccent_immutable(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$ SELECT public.unaccent('public.unaccent', $1) $$;

CREATE TABLE categories (
  slug  text PRIMARY KEY,
  name  text NOT NULL,
  note  text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  image_fit boolean NOT NULL DEFAULT false,
  sort  int NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id         serial PRIMARY KEY,
  slug       text NOT NULL UNIQUE,
  code       text NOT NULL UNIQUE,                 -- mã hãng = mã bên MISA (533.09.989, 22F1809)
  sku_plain  text GENERATED ALWAYS AS (lower(regexp_replace(code, '[^0-9A-Za-z]', '', 'g'))) STORED,
  name       text NOT NULL,
  brand      text NOT NULL,
  category   text NOT NULL REFERENCES categories(slug),
  type       text NOT NULL,
  model      text NOT NULL DEFAULT '',
  price      bigint NOT NULL CHECK (price > 0),
  old_price  bigint CHECK (old_price IS NULL OR old_price > price),
  is_new     boolean NOT NULL DEFAULT false,
  images     jsonb NOT NULL DEFAULT '[]',
  specs      jsonb NOT NULL DEFAULT '[]',           -- [[nhãn, giá trị], …]
  visible    boolean NOT NULL DEFAULT true,
  sold_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_category ON products (category) WHERE visible;
CREATE INDEX products_search_trgm ON products USING gin (unaccent_immutable(lower(name || ' ' || brand)) gin_trgm_ops);
CREATE INDEX products_sku_trgm ON products USING gin (sku_plain gin_trgm_ops);

CREATE TABLE orders (
  id          text PRIMARY KEY,                     -- TH261211-4821
  created_at  timestamptz NOT NULL DEFAULT now(),
  status      text NOT NULL CHECK (status IN ('new', 'bank-wait', 'paid', 'confirmed', 'shipping', 'done', 'cancel')),
  pay         text NOT NULL CHECK (pay IN ('cod', 'bank')),
  name        text NOT NULL,
  phone       text NOT NULL,
  email       text,
  area        text NOT NULL,
  address     text NOT NULL,
  note        text,
  invoice     jsonb,                                -- {company, tax}
  subtotal    bigint NOT NULL,
  install_fee bigint NOT NULL DEFAULT 0,
  total       bigint NOT NULL,
  install     jsonb,                                -- {lines, date, slot, address, status}
  consent_at  timestamptz NOT NULL
);
CREATE INDEX orders_phone ON orders (phone);

CREATE TABLE order_items (
  order_id   text NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id int NOT NULL REFERENCES products(id),
  code       text NOT NULL,
  name       text NOT NULL,
  price      bigint NOT NULL,                       -- giá lúc đặt
  qty        int NOT NULL CHECK (qty BETWEEN 1 AND 99),
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE leads (
  id           serial PRIMARY KEY,
  created_at   timestamptz NOT NULL DEFAULT now(),
  kind         text NOT NULL CHECK (kind IN ('quote', 'callback')),
  name         text,
  phone        text NOT NULL,
  who          text,
  note         text,
  product_code text,
  call_when    text,
  status       text NOT NULL DEFAULT 'new'
);

CREATE TABLE complaints (
  id           text PRIMARY KEY,                    -- KN261211-1234
  created_at   timestamptz NOT NULL DEFAULT now(),
  order_id     text REFERENCES orders(id),
  type         text NOT NULL,
  name         text NOT NULL,
  phone        text NOT NULL,
  content      text NOT NULL,
  ack_by       date NOT NULL,                       -- Luật BVQLNTD 2023 Đ31: 03 ngày làm việc
  negotiate_by date NOT NULL                        -- Đ57: 07 ngày làm việc
);

CREATE TABLE redirects (                            -- link techhomes.vn cũ → trang mới (301)
  from_path text PRIMARY KEY,
  to_path   text NOT NULL,
  hits      int NOT NULL DEFAULT 0
);
