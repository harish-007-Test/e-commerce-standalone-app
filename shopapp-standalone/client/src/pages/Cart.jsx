import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react'
import api from '../api'

export default function Cart() {
  const [cart,    setCart]    = useState({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { fetchCart() }, [])

  async function fetchCart() {
    try { setCart(await api.get('/cart')) }
    catch (e) { console.error(e) }
    finally   { setLoading(false) }
  }

  async function updateQty(productId, qty) {
    if (qty < 1) return removeItem(productId)
    setCart(await api.put(`/cart/${productId}`, { quantity: qty }))
  }

  async function removeItem(productId) {
    setCart(await api.delete(`/cart/${productId}`))
  }

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
    </div>
  )

  if (cart.items.length === 0) return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <ShoppingCart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-6">Add some products to get started.</p>
      <Link to="/products" className="btn-primary px-8 py-2.5">Browse Products</Link>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map(item => (
            <div key={item.productId} className="card p-4 flex items-center gap-4">
              <img
                src={item.product.imageUrl || item.product.image_url}
                alt={item.product.name}
                className="h-20 w-20 rounded-lg object-cover bg-gray-100 shrink-0"
                onError={e => { e.target.src = `https://placehold.co/80x80?text=${encodeURIComponent(item.product.name[0])}` }}
              />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.productId}`}
                  className="font-semibold text-gray-900 hover:text-primary-600 line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-primary-600 font-bold mt-0.5">${Number(item.product.price).toFixed(2)}</p>
              </div>
              <div className="flex items-center border rounded-lg overflow-hidden shrink-0">
                <button onClick={() => updateQty(item.productId, item.quantity - 1)}
                  className="p-1.5 hover:bg-gray-100"><Minus className="h-3.5 w-3.5" /></button>
                <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                <button onClick={() => updateQty(item.productId, item.quantity + 1)}
                  className="p-1.5 hover:bg-gray-100"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <p className="font-bold text-gray-900 w-20 text-right shrink-0">
                ${(item.product.price * item.quantity).toFixed(2)}
              </p>
              <button onClick={() => removeItem(item.productId)}
                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors shrink-0">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card p-6 h-fit sticky top-20">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm text-gray-600 mb-4">
            <div className="flex justify-between">
              <span>Subtotal ({cart.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span>${Number(cart.total).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
          </div>
          <div className="border-t pt-4 flex justify-between font-bold text-gray-900">
            <span>Total</span>
            <span className="text-primary-600 text-lg">${Number(cart.total).toFixed(2)}</span>
          </div>
          <button onClick={() => navigate('/checkout')} className="btn-primary w-full mt-6 py-2.5">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  )
}
