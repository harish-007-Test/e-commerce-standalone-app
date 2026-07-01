shopapp-standalone/
├── package.json            ← root scripts (dev, start, setup, db:setup)
├── .env.example            ← copy to server/.env
├── README.md
│
├── server/                 ← Node.js + Express backend (port 3001)
│   ├── package.json
│   ├── index.js
│   ├── routes/             (auth, products, cart, orders, admin)
│   ├── lib/
│   │   ├── db.js           ← JSON file-based store (no PostgreSQL)
│   │   └── auth.js
│   └── db/
│       └── seed.js         ← seeds admin + 15 products into store.json
│
└── client/                 ← React + Vite + Tailwind (port 5173)
    ├── package.json
    ├── vite.config.js      ← proxies /api → localhost:3001
    └── src/
        ├── App.jsx, main.jsx, api.js
        ├── components/     (Navbar, Layout, ProtectedRoute)
        ├── hooks/useAuth.jsx
        └── pages/          (Home, Products, ProductDetail, Cart,
                              Checkout, Orders, Login, Register, Admin)
