import { useEffect, useState } from 'react'
import { Package, Users, ShoppingBag, DollarSign, Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import api from '../api'

const EMPTY = { name: '', description: '', price: '', imageUrl: '', category: 'electronics' }
const CATS  = ['electronics', 'books', 'clothes']

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

export default function Admin() {
  const [stats,    setStats]    = useState(null)
  const [products, setProducts] = useState([])
  const [orders,   setOrders]   = useState([])
  const [tab,      setTab]      = useState('products')
  const [form,     setForm]     = useState(EMPTY)
  const [editing,  setEditing]  = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [s, p, o] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/products'),
        api.get('/orders'),
      ])
      setStats(s); setProducts(p); setOrders(o)
    } catch (e) { setError(e.error || 'Failed to load data.') }
    finally     { setLoading(false) }
  }

  function startAdd() { setForm(EMPTY); setEditing(null); setShowForm(true); setError('') }
  function startEdit(p) {
    setForm({ name: p.name, description: p.description, price: p.price, imageUrl: p.image_url || p.imageUrl, category: p.category })
    setEditing(p.id); setShowForm(true); setError('')
  }

  async function saveProduct(e) {
    e.preventDefault(); setError(''); setSaving(true)
    try {
      if (editing) {
        const updated = await api.put(`/products/${editing}`, form)
        setProducts(ps => ps.map(p => p.id === editing ? updated : p))
      } else {
        const created = await api.post('/products', form)
        setProducts(ps => [...ps, created])
      }
      setShowForm(false)
    } catch (err) {
      setError(err.error || 'Save failed.')
    } finally { setSaving(false) }
  }

  async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return
    await api.delete(`/products/${id}`)
    setProducts(ps => ps.filter(p => p.id !== id))
  }

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
    </div>
  )

  const labelCls = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard icon={ShoppingBag} label="Total Products" value={stats.totalProducts} color="bg-primary-600" />
          <StatCard icon={Package}    label="Total Orders"   value={stats.totalOrders}   color="bg-green-600" />
          <StatCard icon={Users}      label="Total Users"    value={stats.totalUsers}     color="bg-purple-600" />
          <StatCard icon={DollarSign} label="Revenue"        value={`$${Number(stats.totalRevenue).toFixed(2)}`} color="bg-amber-500" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b mb-6 gap-6">
        {['products', 'orders'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`pb-3 text-sm font-semibold capitalize border-b-2 transition-colors ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      {/* Products Tab */}
      {tab === 'products' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={startAdd} className="btn-primary">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>

          {/* Product Form */}
          {showForm && (
            <div className="card p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-gray-900">{editing ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={() => setShowForm(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={saveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Product Name *</label>
                  <input className="input" required value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Description *</label>
                  <textarea className="input resize-none" rows={3} required value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div>
                  <label className={labelCls}>Price ($) *</label>
                  <input className="input" type="number" step="0.01" min="0" required value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
                </div>
                <div>
                  <label className={labelCls}>Category *</label>
                  <select className="input" value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Image URL *</label>
                  <input className="input" required value={form.imageUrl}
                    onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." />
                </div>
                <div className="sm:col-span-2 flex gap-3 justify-end">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    <Check className="h-4 w-4" />
                    {saving ? 'Saving…' : editing ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Product', 'Category', 'Price', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url || p.imageUrl} alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover bg-gray-100"
                          onError={e => { e.target.src = 'https://placehold.co/40x40?text=?' }} />
                        <span className="font-medium text-gray-900 line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="badge bg-primary-50 text-primary-700">{p.category}</span></td>
                    <td className="px-4 py-3 font-semibold text-gray-900">${Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => startEdit(p)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 transition-colors"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => deleteProduct(p.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">#{o.id}</td>
                  <td className="px-4 py-3 text-gray-700">{o.userEmail}</td>
                  <td className="px-4 py-3 text-gray-700">{(o.items || []).length} item{(o.items || []).length !== 1 ? 's' : ''}</td>
                  <td className="px-4 py-3 font-semibold text-primary-600">${Number(o.total).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="badge bg-amber-100 text-amber-800">{o.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(o.createdAt || o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
