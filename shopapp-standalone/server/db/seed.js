import bcrypt from 'bcrypt'
import { resetStore, seedDirect } from '../lib/db.js'

const products = [
  { name: 'Wireless Headphones',   price: 79.99,   category: 'electronics', image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',   description: 'Premium over-ear wireless headphones with 30-hour battery and active noise cancellation.' },
  { name: 'AirPods Pro',           price: 249.00,  category: 'electronics', image_url: 'https://images.unsplash.com/photo-1588423771073-b8903fead85c?w=600&q=80',   description: 'True wireless earbuds with spatial audio, adaptive transparency, and MagSafe charging.' },
  { name: 'Samsung 65" QLED 4K TV',price: 1299.99, category: 'electronics', image_url: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80',   description: 'Quantum Dot technology delivers brilliant colour and contrast in every scene.' },
  { name: 'Mechanical Keyboard',   price: 129.99,  category: 'electronics', image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',   description: 'TKL layout with Cherry MX Blue switches, per-key RGB backlight.' },
  { name: 'Sony Alpha A7 III',     price: 1999.00, category: 'electronics', image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80',   description: 'Full-frame mirrorless camera with 24.2 MP BSI-CMOS sensor and 693-point AF.' },
  { name: 'iPad Pro 12.9"',        price: 1099.00, category: 'electronics', image_url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',   description: 'M2 chip, Liquid Retina XDR display, and USB-C with Thunderbolt connectivity.' },
  { name: 'Smart Watch Series 9',  price: 399.00,  category: 'electronics', image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',   description: 'Health monitoring, crash detection, and 18-hour battery in a sleek aluminium case.' },
  { name: 'The Art of Clean Code', price: 34.99,   category: 'books',       image_url: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80',   description: 'Master software craftsmanship with practical advice on writing clean, maintainable code.' },
  { name: 'Atomic Habits',         price: 18.99,   category: 'books',       image_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80', description: 'An easy and proven way to build good habits and break bad ones. #1 NYT bestseller.' },
  { name: 'Deep Work',             price: 16.99,   category: 'books',       image_url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80',   description: 'Rules for focused success in a distracted world by Cal Newport.' },
  { name: 'The Pragmatic Programmer',price: 49.99, category: 'books',       image_url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80',   description: 'Your journey to mastery — 20th anniversary edition. Essential reading for every developer.' },
  { name: 'Slim Fit Chino Pants',  price: 59.99,   category: 'clothes',     image_url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80',   description: 'Stretch-cotton slim fit chinos, available in 12 colours. Machine washable.' },
  { name: 'Classic Oxford Shirt',  price: 45.00,   category: 'clothes',     image_url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',   description: 'Tailored cotton Oxford shirt with button-down collar. Office to weekend ready.' },
  { name: 'Leather Sneakers',      price: 89.99,   category: 'clothes',     image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',     description: 'Premium full-grain leather sneakers with EVA foam sole. Minimalist design.' },
  { name: 'Merino Wool Sweater',   price: 74.99,   category: 'clothes',     image_url: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80',     description: '100% merino wool crew-neck sweater. Naturally temperature-regulating and itch-free.' },
]

async function seed() {
  console.log('Resetting local store...')
  resetStore()

  const adminHash = await bcrypt.hash('admin123', 12)

  seedDirect({
    users: [
      {
        id: 1,
        email: 'admin@admin.com',
        password_hash: adminHash,
        role: 'admin',
        first_name: 'Admin',
        last_name: 'User',
        date_of_birth: null,
        gender: null,
        phone_country_code: null,
        phone_number: null,
        country: null,
        address: null,
        created_at: new Date().toISOString(),
      },
    ],
    products: products.map((p, i) => ({
      id: i + 1,
      ...p,
      created_at: new Date().toISOString(),
    })),
    cart_items: [],
    orders: [],
  })

  console.log(`Seeded 1 admin + ${products.length} products.`)
  console.log('Admin credentials: admin@admin.com / admin123')
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
