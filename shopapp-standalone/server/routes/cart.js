import { Router } from 'express'
import { query } from '../lib/db.js'
import { requireAuth } from '../lib/auth.js'

const router = Router()

async function buildCart(userId) {
  const { rows } = await query(
    `SELECT ci.product_id, ci.quantity,
            p.id, p.name, p.description, p.price, p.image_url, p.category
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = $1`,
    [userId]
  )
  const items = rows.map(r => ({
    productId: r.product_id,
    quantity:  r.quantity,
    product:   { id: r.id, name: r.name, description: r.description, price: Number(r.price), imageUrl: r.image_url, category: r.category },
  }))
  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  return { items, total }
}

// GET /api/cart
router.get('/', requireAuth, async (req, res) => {
  res.json(await buildCart(req.user.userId))
})

// POST /api/cart  — add or increment
router.post('/', requireAuth, async (req, res) => {
  const { productId, quantity } = req.body
  if (!productId || !quantity || quantity < 1)
    return res.status(400).json({ error: 'Invalid productId or quantity.' })

  const { rows } = await query(
    'SELECT quantity FROM cart_items WHERE user_id=$1 AND product_id=$2',
    [req.user.userId, productId]
  )
  if (rows[0]) {
    await query(
      'UPDATE cart_items SET quantity=$1 WHERE user_id=$2 AND product_id=$3',
      [rows[0].quantity + quantity, req.user.userId, productId]
    )
  } else {
    await query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3)',
      [req.user.userId, productId, quantity]
    )
  }
  res.json(await buildCart(req.user.userId))
})

// PUT /api/cart/:productId  — set exact quantity
router.put('/:productId', requireAuth, async (req, res) => {
  const productId = Number(req.params.productId)
  const { quantity } = req.body
  if (isNaN(productId) || !quantity || quantity < 1)
    return res.status(400).json({ error: 'Invalid productId or quantity.' })

  await query(
    'UPDATE cart_items SET quantity=$1 WHERE user_id=$2 AND product_id=$3',
    [quantity, req.user.userId, productId]
  )
  res.json(await buildCart(req.user.userId))
})

// DELETE /api/cart/:productId  — remove one item
router.delete('/:productId', requireAuth, async (req, res) => {
  const productId = Number(req.params.productId)
  if (isNaN(productId)) return res.status(400).json({ error: 'Invalid productId.' })
  await query(
    'DELETE FROM cart_items WHERE user_id=$1 AND product_id=$2',
    [req.user.userId, productId]
  )
  res.json(await buildCart(req.user.userId))
})

// DELETE /api/cart  — clear entire cart
router.delete('/', requireAuth, async (req, res) => {
  await query('DELETE FROM cart_items WHERE user_id=$1', [req.user.userId])
  res.json({ success: true })
})

export default router
