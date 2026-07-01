import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DATA_DIR  = path.resolve(__dirname, '../data')
const DATA_FILE = path.join(DATA_DIR, 'store.json')
const DEFAULT_DATA = { users: [], products: [], cart_items: [], orders: [] }

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2))
}

function readStore() {
  ensureStore()
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
}

function writeStore(store) {
  ensureStore()
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2))
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

function num(v) { return Number(v) }

export async function query(text, params = []) {
  const store = readStore()
  const sql   = String(text).trim()
  const norm  = sql.replace(/\s+/g, ' ').toLowerCase()

  if (norm.startsWith('select id from users where email = $1')) {
    const email = params[0]
    return { rows: store.users.filter(u => u.email === email).map(u => ({ id: u.id })) }
  }

  if (norm.startsWith('select * from users where email = $1')) {
    const email = params[0]
    return { rows: store.users.filter(u => u.email === email) }
  }

  if (norm.startsWith('select id, email, role, created_at from users where id = $1')) {
    const id = num(params[0])
    return { rows: store.users.filter(u => u.id === id).map(({ id, email, role, created_at }) => ({ id, email, role, created_at })) }
  }

  if (norm.startsWith('select email from users where id=$1')) {
    const id = num(params[0])
    return { rows: store.users.filter(u => u.id === id).map(u => ({ email: u.email })) }
  }

  if (norm.startsWith('select id, email from users where id = any($1::int[])')) {
    const ids = params[0].map(Number)
    return { rows: store.users.filter(u => ids.includes(u.id)).map(u => ({ id: u.id, email: u.email })) }
  }

  if (norm.startsWith('insert into users')) {
    const [email, password_hash, first_name, last_name, date_of_birth, gender, phone_country_code, phone_number, country, address] = params
    const user = {
      id: nextId(store.users),
      email, password_hash,
      role: norm.includes("'admin'") ? 'admin' : 'user',
      first_name: first_name || null,
      last_name: last_name || null,
      date_of_birth: date_of_birth || null,
      gender: gender || null,
      phone_country_code: phone_country_code || null,
      phone_number: phone_number || null,
      country: country || null,
      address: address || null,
      created_at: new Date().toISOString(),
    }
    store.users.push(user)
    writeStore(store)
    return { rows: [{ id: user.id, email: user.email, role: user.role, created_at: user.created_at }] }
  }

  if (norm.startsWith('update users set password_hash = $1 where email = $2')) {
    const [password_hash, email] = params
    const user = store.users.find(u => u.email === email)
    if (user) { user.password_hash = password_hash; writeStore(store) }
    return { rows: [] }
  }

  if (norm.startsWith('select * from products') && norm.includes('order by id')) {
    let results = [...store.products]
    const whereMatch = norm.match(/where (.+?) order by id/)
    if (whereMatch) {
      const conditions = whereMatch[1].split(' and ')
      let idx = 0
      for (const cond of conditions) {
        const p = params[idx++]
        if (cond.includes('name ilike')) {
          const s = String(p).replace(/%/g, '').toLowerCase()
          results = results.filter(prod => prod.name.toLowerCase().includes(s))
        } else if (cond.startsWith('category =')) {
          results = results.filter(prod => prod.category === p)
        } else if (cond.includes('price >=')) {
          results = results.filter(prod => Number(prod.price) >= Number(p))
        } else if (cond.includes('price <=')) {
          results = results.filter(prod => Number(prod.price) <= Number(p))
        }
      }
    }
    return { rows: results.map(p => ({ ...p, price: Number(p.price) })) }
  }

  if (norm.startsWith('select * from products where id = $1')) {
    const id = num(params[0])
    return { rows: store.products.filter(p => p.id === id).map(p => ({ ...p, price: Number(p.price) })) }
  }

  if (norm.startsWith('insert into products')) {
    const [name, description, price, image_url, category] = params
    const product = { id: nextId(store.products), name, description, price: Number(price), image_url, category, created_at: new Date().toISOString() }
    store.products.push(product)
    writeStore(store)
    return { rows: [{ ...product }] }
  }

  if (norm.startsWith('update products set')) {
    const [name, description, price, image_url, category, id] = params
    const product = store.products.find(p => p.id === num(id))
    if (product) {
      Object.assign(product, { name, description, price: Number(price), image_url, category })
      writeStore(store)
    }
    return { rows: product ? [{ ...product, price: Number(product.price) }] : [] }
  }

  if (norm.startsWith('delete from products where id = $1')) {
    const id = num(params[0])
    store.products = store.products.filter(p => p.id !== id)
    store.cart_items = store.cart_items.filter(c => c.product_id !== id)
    writeStore(store)
    return { rows: [] }
  }

  if (norm.startsWith('select quantity from cart_items where user_id=$1 and product_id=$2')) {
    const [user_id, product_id] = params.map(Number)
    return { rows: store.cart_items.filter(c => c.user_id === user_id && c.product_id === product_id).map(c => ({ quantity: c.quantity })) }
  }

  if (norm.startsWith('select ci.product_id, ci.quantity,') || norm.startsWith('select ci.product_id, ci.quantity, p.id')) {
    const userId = num(params[0])
    const full = norm.includes('p.name, p.description, p.price, p.image_url, p.category')
    const rows = store.cart_items
      .filter(c => c.user_id === userId)
      .map(c => {
        const p = store.products.find(x => x.id === c.product_id)
        if (!p) return null
        if (full) return { product_id: c.product_id, quantity: c.quantity, id: p.id, name: p.name, description: p.description, price: Number(p.price), image_url: p.image_url, category: p.category }
        return { product_id: c.product_id, quantity: c.quantity, price: Number(p.price), name: p.name }
      })
      .filter(Boolean)
    return { rows }
  }

  if (norm.startsWith('insert into cart_items')) {
    const [user_id, product_id, quantity] = params.map(Number)
    store.cart_items.push({ id: nextId(store.cart_items), user_id, product_id, quantity })
    writeStore(store)
    return { rows: [] }
  }

  if (norm.startsWith('update cart_items set quantity=$1 where user_id=$2 and product_id=$3')) {
    const [quantity, user_id, product_id] = params.map(Number)
    const item = store.cart_items.find(c => c.user_id === user_id && c.product_id === product_id)
    if (item) { item.quantity = quantity; writeStore(store) }
    return { rows: [] }
  }

  if (norm.startsWith('delete from cart_items where user_id=$1 and product_id=$2')) {
    const [user_id, product_id] = params.map(Number)
    store.cart_items = store.cart_items.filter(c => !(c.user_id === user_id && c.product_id === product_id))
    writeStore(store)
    return { rows: [] }
  }

  if (norm.startsWith('delete from cart_items where user_id=$1')) {
    const user_id = num(params[0])
    store.cart_items = store.cart_items.filter(c => c.user_id !== user_id)
    writeStore(store)
    return { rows: [] }
  }

  if (norm.startsWith('insert into orders')) {
    const [user_id, shipping_address, total, itemsJson] = params
    const order = {
      id: nextId(store.orders),
      user_id: num(user_id),
      status: 'pending',
      shipping_address,
      total: Number(total),
      items: typeof itemsJson === 'string' ? JSON.parse(itemsJson) : itemsJson,
      created_at: new Date().toISOString(),
    }
    store.orders.push(order)
    writeStore(store)
    return { rows: [{ ...order }] }
  }

  if (norm.startsWith('select * from orders where user_id=$1 order by created_at desc')) {
    const userId = num(params[0])
    return { rows: [...store.orders].filter(o => o.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(o => ({ ...o, total: Number(o.total) })) }
  }

  if (norm.startsWith('select * from orders order by created_at desc')) {
    return { rows: [...store.orders].sort((a, b) => b.created_at.localeCompare(a.created_at)).map(o => ({ ...o, total: Number(o.total) })) }
  }

  if (norm.startsWith('select count(*) as count from products')) return { rows: [{ count: store.products.length }] }
  if (norm.startsWith('select count(*) as count from orders')) return { rows: [{ count: store.orders.length }] }
  if (norm.startsWith('select count(*) as count from users')) return { rows: [{ count: store.users.length }] }
  if (norm.startsWith('select coalesce(sum(total),0) as total from orders')) return { rows: [{ total: store.orders.reduce((sum, o) => sum + Number(o.total), 0) }] }
  if (norm.startsWith('select o.*, u.email from orders o left join users u on u.id = o.user_id order by o.created_at desc limit 5')) {
    const rows = [...store.orders]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5)
      .map(o => ({ ...o, total: Number(o.total), email: store.users.find(u => u.id === o.user_id)?.email || '' }))
    return { rows }
  }

  throw new Error(`Unsupported query: ${text}`)
}

export function resetStore() {
  writeStore(JSON.parse(JSON.stringify(DEFAULT_DATA)))
}

export function seedDirect(data) {
  writeStore(data)
}

export function readData() {
  return readStore()
}
