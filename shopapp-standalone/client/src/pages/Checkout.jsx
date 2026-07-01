import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, MapPin, CheckCircle } from 'lucide-react'
import api from '../api'

export default function Checkout() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    shippingAddress: '', cardName: '', cardNumber: '', expiry: '', cvv: '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [done,    setDone]    = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/orders', {
        shippingAddress: form.shippingAddress,
        cardName:  form.cardName,
        cardNumber: form.cardNumber.replace(/\s/g, ''),
      })
      setDone(true)
    } catch (err) {
      setError(err.error || 'Checkout failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (done) return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
      <p className="text-gray-500 mb-6">Thank you for your purchase. We'll deliver it soon.</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate('/orders')} className="btn-primary px-6 py-2.5">View Orders</button>
        <button onClick={() => navigate('/products')} className="btn-secondary px-6 py-2.5">Continue Shopping</button>
      </div>
    </div>
  )

  const labelCls = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {/* Shipping */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-4">
            <MapPin className="h-5 w-5 text-primary-600" /> Shipping Address
          </h2>
          <label className={labelCls}>Full shipping address *</label>
          <textarea className="input resize-none" rows={3} required
            placeholder="123 Main Street, City, State, PIN code"
            value={form.shippingAddress}
            onChange={e => set('shippingAddress', e.target.value)} />
        </div>

        {/* Payment */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-4">
            <CreditCard className="h-5 w-5 text-primary-600" /> Payment Details
          </h2>
          <p className="text-xs text-gray-400 mb-4 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            This is a demo — no real payment is processed. Use any card details.
          </p>
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Name on card *</label>
              <input className="input" required placeholder="John Doe" value={form.cardName}
                onChange={e => set('cardName', e.target.value)} autoComplete="cc-name" />
            </div>
            <div>
              <label className={labelCls}>Card number *</label>
              <input className="input" required placeholder="4111 1111 1111 1111" maxLength={19}
                value={form.cardNumber}
                onChange={e => set('cardNumber', e.target.value.replace(/[^\d\s]/g, '').slice(0, 19))}
                autoComplete="cc-number" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Expiry *</label>
                <input className="input" required placeholder="MM/YY" maxLength={5} value={form.expiry}
                  onChange={e => set('expiry', e.target.value)} autoComplete="cc-exp" />
              </div>
              <div>
                <label className={labelCls}>CVV *</label>
                <input className="input" required placeholder="123" maxLength={4} value={form.cvv}
                  onChange={e => set('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  autoComplete="cc-csc" />
              </div>
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
          {loading ? 'Placing order…' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}
