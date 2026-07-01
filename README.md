# ShopApp — Local Setup Guide

Full-stack e-commerce app: **Node.js/Express** backend + **React/Vite** frontend.  
No PostgreSQL required — all data is stored in a local JSON file.

---

## File Structure

```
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
```

---

## Prerequisites

- **Node.js 18+**
- No PostgreSQL or any database server needed

---

## Step 1 — Install

```bash
npm run setup
```

---

## Step 2 — Seed data

```bash
npm run db:setup
```

This resets `server/data/store.json` and seeds:

| Item | Details |
|------|---------|
| Admin account | admin@admin.com / admin123 |
| Products | 15 products across electronics, books, and clothes |

---

## Step 3 — Run

```bash
npm start
```

or for hot-reload development:

```bash
npm run dev
```

| Service | URL |
|---------|-----|
| React frontend | http://localhost:5173 |
| Express API | http://localhost:3001 |

---

## Notes

- Data lives in `server/data/store.json` — fully offline, no cloud required.
- Re-run `npm run db:setup` anytime to reset to the original product catalog.
- The admin account (`admin@admin.com / admin123`) is created fresh each time you seed.
- JWT secret is read from `server/.env` (copy `.env.example` → `server/.env`).

---

## Products included

| # | Name | Category | Price |
|---|------|----------|-------|
| 1 | Wireless Headphones | Electronics | $79.99 |
| 2 | AirPods Pro | Electronics | $249.00 |
| 3 | Samsung 65" QLED 4K TV | Electronics | $1,299.99 |
| 4 | Mechanical Keyboard | Electronics | $129.99 |
| 5 | Sony Alpha A7 III | Electronics | $1,999.00 |
| 6 | iPad Pro 12.9" | Electronics | $1,099.00 |
| 7 | Smart Watch Series 9 | Electronics | $399.00 |
| 8 | The Art of Clean Code | Books | $34.99 |
| 9 | Atomic Habits | Books | $18.99 |
| 10 | Deep Work | Books | $16.99 |
| 11 | The Pragmatic Programmer | Books | $49.99 |
| 12 | Slim Fit Chino Pants | Clothes | $59.99 |
| 13 | Classic Oxford Shirt | Clothes | $45.00 |
| 14 | Leather Sneakers | Clothes | $89.99 |
| 15 | Merino Wool Sweater | Clothes | $74.99 |
