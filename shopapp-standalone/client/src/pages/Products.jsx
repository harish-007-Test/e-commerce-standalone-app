import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import api from '../api'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState(searchParams.get('search') || '')
  const [category,  setCategory]  = useState(searchParams.get('category') || '')
  const [minPrice,  setMinPrice]  = useState('')
  const [maxPrice,  setMaxPrice]  = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (search)   params.set('search',   search)
    if (category) params.set('category', category)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)
    setSearchParams(params, { replace: true })

    setLoading(true)
    api.get(`/products?${params.toString()}`)
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [search, category, minPrice, maxPrice])

  const CATS = ['', 'electronics', 'books', 'clothes']

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
        <p className="text-gray-500 mt-1">Discover our curated selection</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-8 flex flex-wrap items-center gap-4">
        <SlidersHorizontal className="h-4 w-4 text-gray-400 shrink-0" />
        <div className="flex-1 min-w-48 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input className="input pl-9" placeholder="Search products…" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={category} onChange={e => setCategory(e.target.value)}>
          {CATS.map(c => (
            <option key={c} value={c}>{c ? c.charAt(0).toUpperCase() + c.slice(1) : 'All Categories'}</option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <input className="input w-28" type="number" placeholder="Min $" value={minPrice}
            onChange={e => setMinPrice(e.target.value)} min="0" />
          <span className="text-gray-400">–</span>
          <input className="input w-28" type="number" placeholder="Max $" value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)} min="0" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg font-medium">No products found.</p>
          <p className="text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{products.length} product{products.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map(p => (
              <Link key={p.id} to={`/products/${p.id}`} className="card overflow-hidden group hover:shadow-md transition-shadow">
                <div className="aspect-video overflow-hidden bg-gray-100">
                  <img src={p.image_url} alt={p.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => { e.target.src = `https://placehold.co/400x300?text=${encodeURIComponent(p.name)}` }} />
                </div>
                <div className="p-4">
                  <span className="badge bg-primary-50 text-primary-700 mb-2">{p.category}</span>
                  <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 group-hover:text-primary-600 transition-colors">{p.name}</h3>
                  <p className="text-primary-600 font-bold mt-2">${Number(p.price).toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
