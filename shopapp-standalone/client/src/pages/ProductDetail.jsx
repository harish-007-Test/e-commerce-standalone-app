import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, ArrowLeft, Plus, Minus } from 'lucide-react'
import api from '../api'
import { useAuth } from '../hooks/useAuth'

export default function ProductDetail() {
  const { id }      = useParams()
  const { user }    = useAuth()
  const navigate    = useNavigate()
  const [product,   setProduct]   = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [qty,       setQty]       = useState(1)
  const [adding,    setAdding]    = useState(false)
  const [message,   setMessage]   = useState('')

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(setProduct)
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false))
  }, [id])

  async function addToCart() {
    if (!user) return navigate('/login')
    setAdding(true)
    try {
      await api.post('/cart', { productId: product.id, quantity: qty })
      setMessage('Added to cart!')
      setTimeout(() => setMessage(''), 2000)
    } catch (e) {
      setMessage(e.error || 'Failed to add.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
    </div>
  )
  if (!product) return null

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link to="/products" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-8">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="rounded-xl overflow-hidden bg-gray-100 aspect-square">
          <img src={product.image_url} alt={product.name}
            className="h-full w-full object-cover"
            onError={e => { e.target.src = `https://placehold.co/600x600?text=${encodeURIComponent(product.name)}` }} />
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="badge bg-primary-50 text-primary-700 w-fit mb-3">{product.category}</span>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
          <p className="text-3xl font-bold text-primary-600 mb-6">${Number(product.price).toFixed(2)}</p>
          <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

          {/* Quantity + Add */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                className="p-2 hover:bg-gray-100 transition-colors">
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 py-2 font-semibold">{qty}</span>
              <button onClick={() => setQty(q => q + 1)}
                className="p-2 hover:bg-gray-100 transition-colors">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={addToCart} disabled={adding}
              className="btn-primary flex-1 py-2.5">
              <ShoppingCart className="h-4 w-4" />
              {adding ? 'Adding…' : 'Add to Cart'}
            </button>
          </div>

          {message && (
            <p className="text-sm text-green-600 font-medium">{message}</p>
          )}
        </div>
      </div>
    </div>
  )
}
