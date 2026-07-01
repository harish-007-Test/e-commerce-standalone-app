import { Router } from 'express'
import { query } from '../lib/db.js'
import { requireAuth } from '../lib/auth.js'

const router = Router()

// POST /api/orders  — place order from current cart
router.post('/', requireAuth, async (req, res) => {
  const { shippingAddress, cardName, cardNumber } = req.body
  if (!shippingAddress || !cardName || !cardNumber)
    return res.status(400).json({ error: 'All checkout fields are required.' })

  const userId = req.user.userId

  const { rows: cartRows } = await query(
    `SELECT ci.product_id, ci.quantity, p.price, p.name
     FROM cart_items ci JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = $1`,
    [userId]
  )
  if (!cartRows.length) return res.status(400).json({ error: 'Cart is empty.' })

  const orderItems = cartRows.map(r => ({
    productId:       r.product_id,
    productName:     r.name,
    quantity:        r.quantity,
    priceAtPurchase: Number(r.price),
  }))
  const total = orderItems.reduce((sum, i) => sum + i.priceAtPurchase * i.quantity, 0)

  const { rows: userRows } = await query('SELECT email FROM users WHERE id=$1', [userId])

  const { rows: orderRows } = await query(
    `INSERT INTO orders (user_id, status, shipping_address, total, items)
     VALUES ($1,'pending',$2,$3,$4) RETURNING *`,
    [userId, shippingAddress, total, JSON.stringify(orderItems)]
  )
  await query('DELETE FROM cart_items WHERE user_id=$1', [userId])

  const order = orderRows[0]
  res.status(201).json({
    id:              order.id,
    userId:          order.user_id,
    status:          order.status,
    shippingAddress: order.shipping_address,
    total:           Number(order.total),
    items:           orderItems,
    userEmail:       userRows[0]?.email || '',
    createdAt:       order.created_at,
  })
})

// GET /api/orders  — own orders; admin sees all
router.get('/', requireAuth, async (req, res) => {
  const { userId, role } = req.user
  const { rows } = role === 'admin'
    ? await query('SELECT * FROM orders ORDER BY created_at DESC', [])
    : await query('SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC', [userId])

  const uids    = [...new Set(rows.map(o => o.user_id))]
  const emailMap = {}
  if (uids.length) {
    const { rows: users } = await query(
      `SELECT id, email FROM users WHERE id = ANY($1::int[])`, [uids]
    )
    users.forEach(u => { emailMap[u.id] = u.email })
  }

  res.json(rows.map(o => ({
    id:              o.id,
    userId:          o.user_id,
    status:          o.status,
    shippingAddress: o.shipping_address,
    total:           Number(o.total),
    items:           o.items,
    userEmail:       emailMap[o.user_id] || '',
    createdAt:       o.created_at,
  })))
})

export default router
