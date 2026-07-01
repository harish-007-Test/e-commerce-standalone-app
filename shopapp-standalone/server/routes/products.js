import { Router } from 'express'
import { query } from '../lib/db.js'
import { requireAdmin } from '../lib/auth.js'

const router = Router()
const VALID_CATEGORIES = ['electronics', 'books', 'clothes']

// GET /api/products  — optional ?search= &category= &minPrice= &maxPrice=
router.get('/', async (req, res) => {
  const { search, category, minPrice, maxPrice } = req.query
  const conditions = []
  const params     = []

  if (search) {
    params.push(`%${search}%`)
    conditions.push(`name ILIKE $${params.length}`)
  }
  if (category && VALID_CATEGORIES.includes(category)) {
    params.push(category)
    conditions.push(`category = $${params.length}`)
  }
  if (minPrice) {
    params.push(Number(minPrice))
    conditions.push(`price >= $${params.length}`)
  }
  if (maxPrice) {
    params.push(Number(maxPrice))
    conditions.push(`price <= $${params.length}`)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const { rows } = await query(`SELECT * FROM products ${where} ORDER BY id`, params)
  res.json(rows.map(p => ({ ...p, price: Number(p.price) })))
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID.' })

  const { rows } = await query('SELECT * FROM products WHERE id = $1', [id])
  if (!rows[0]) return res.status(404).json({ error: 'Product not found.' })
  res.json({ ...rows[0], price: Number(rows[0].price) })
})

// POST /api/products  (admin only)
router.post('/', requireAdmin, async (req, res) => {
  const { name, description, price, imageUrl, category } = req.body
  if (!name || !description || price == null || !imageUrl || !category)
    return res.status(400).json({ error: 'All fields are required.' })
  if (!VALID_CATEGORIES.includes(category))
    return res.status(400).json({ error: 'Invalid category.' })

  const { rows } = await query(
    'INSERT INTO products (name, description, price, image_url, category) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [name, description, price, imageUrl, category]
  )
  res.status(201).json({ ...rows[0], price: Number(rows[0].price) })
})

// PUT /api/products/:id  (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID.' })

  const { name, description, price, imageUrl, category } = req.body
  if (!VALID_CATEGORIES.includes(category))
    return res.status(400).json({ error: 'Invalid category.' })

  const { rows } = await query(
    `UPDATE products SET name=$1, description=$2, price=$3, image_url=$4, category=$5
     WHERE id=$6 RETURNING *`,
    [name, description, price, imageUrl, category, id]
  )
  if (!rows[0]) return res.status(404).json({ error: 'Product not found.' })
  res.json({ ...rows[0], price: Number(rows[0].price) })
})

// DELETE /api/products/:id  (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID.' })
  await query('DELETE FROM products WHERE id = $1', [id])
  res.json({ success: true })
})

export default router
