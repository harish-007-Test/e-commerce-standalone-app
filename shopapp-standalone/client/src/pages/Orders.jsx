import { useEffect, useState } from 'react'
import { Package } from 'lucide-react'
import api from '../api'

const STATUS_COLORS = {
  pending:   'bg-amber-100 text-amber-800',
  shipped:   'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function Orders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders')
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
    </div>
  )

  if (orders.length === 0) return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
      <p className="text-gray-500">Your order history will appear here.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Order History</h1>

      <div className="space-y-6">
        {orders.map(order => (
          <div key={order.id} className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-sm text-gray-500">Order #{order.id}</p>
                <p className="text-xs text-gray-400">{new Date(order.createdAt || order.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
                  {order.status}
                </span>
                <span className="font-bold text-primary-600 text-lg">${Number(order.total).toFixed(2)}</span>
              </div>
            </div>

            <div className="text-sm text-gray-500 mb-4">
              <span className="font-medium text-gray-700">Ship to:</span> {order.shippingAddress}
            </div>

            <div className="border-t pt-4 space-y-2">
              {(order.items || []).map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.productName} × {item.quantity}</span>
                  <span className="text-gray-900 font-medium">${(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
