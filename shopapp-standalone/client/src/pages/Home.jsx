import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Shield, Truck } from 'lucide-react'

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', emoji: '💻', desc: 'Headphones, cameras, tablets & more' },
  { name: 'Books',       slug: 'books',       emoji: '📚', desc: 'Bestsellers, tech, self-improvement' },
  { name: 'Clothing',    slug: 'clothes',     emoji: '👕', desc: 'Shirts, pants, sneakers & accessories' },
]

const PERKS = [
  { icon: Truck,   title: 'Free Shipping',    desc: 'On all orders over ₹999' },
  { icon: Shield,  title: 'Secure Payments',  desc: 'Your data is always protected' },
  { icon: Zap,     title: 'Fast Delivery',    desc: '2–5 business days to your door' },
]

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-50 to-white py-20 px-4">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-5xl font-extrabold text-gray-900 leading-tight mb-4">
            Everything you need,{' '}
            <span className="text-primary-600">delivered to your door.</span>
          </h1>
          <p className="text-lg text-gray-500 mb-8">
            Curated electronics, books, and clothing at unbeatable prices. Fast shipping, easy returns.
          </p>
          <Link to="/products" className="btn-primary px-8 py-3 text-base">
            Shop Now <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Shop by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {CATEGORIES.map(c => (
              <Link
                key={c.slug}
                to={`/products?category=${c.slug}`}
                className="card p-8 text-center hover:shadow-md hover:border-primary-300 transition-all group"
              >
                <div className="text-5xl mb-4">{c.emoji}</div>
                <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">{c.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{c.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="bg-primary-600 py-12 px-4">
        <div className="mx-auto max-w-5xl grid grid-cols-1 sm:grid-cols-3 gap-8 text-white text-center">
          {PERKS.map(p => (
            <div key={p.title}>
              <p.icon className="h-8 w-8 mx-auto mb-3 opacity-90" />
              <h3 className="font-semibold text-lg">{p.title}</h3>
              <p className="text-primary-100 text-sm mt-1">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
