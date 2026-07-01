-- Run this file once to set up your database:
--   psql $DATABASE_URL -f server/db/schema.sql
-- Or from psql:  \i server/db/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id               SERIAL PRIMARY KEY,
  email            TEXT UNIQUE NOT NULL,
  password_hash    TEXT NOT NULL,
  role             TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  first_name       TEXT,
  last_name        TEXT,
  date_of_birth    DATE,
  gender           TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  phone_country_code TEXT,
  phone_number     TEXT,
  country          TEXT,
  address          TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  price       NUMERIC(10, 2) NOT NULL,
  image_url   TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('electronics', 'books', 'clothes')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL DEFAULT 1,
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  user_id          INTEGER REFERENCES users(id),
  status           TEXT DEFAULT 'pending',
  shipping_address TEXT NOT NULL,
  total            NUMERIC(10, 2) NOT NULL,
  items            JSONB NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
