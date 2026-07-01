import { Router } from 'express'
import { query } from '../lib/db.js'
import { requireAdmin } from '../lib/auth.js'

const router = Router()

// GET /api/admin/stats
router.get('/stats', requireAdmin, async (_req, res) => {
  const { rows: [pc] } = await query('SELECT COUNT(*) AS count FROM products', [])
  const { rows: [oc] } = await query('SELECT COUNT(*) AS count FROM orders', [])
  const { rows: [uc] } = await query('SELECT COUNT(*) AS count FROM users', [])
  const { rows: [rv] } = await query('SELECT COALESCE(SUM(total),0) AS total FROM orders', [])
  const { rows: recent } = await query(
    'SELECT o.*, u.email FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 5',
    []
  )

  res.json({
    totalProducts: Number(pc.count),
    totalOrders:   Number(oc.count),
    totalUsers:    Number(uc.count),
    totalRevenue:  Number(rv.total),
    recentOrders:  recent.map(o => ({
      id:              o.id,
      status:          o.status,
      shippingAddress: o.shipping_address,
      total:           Number(o.total),
      items:           o.items,
      userEmail:       o.email || '',
      createdAt:       o.created_at,
    })),
  })
})

export default router
