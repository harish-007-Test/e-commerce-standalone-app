import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRouter    from './routes/auth.js'
import productsRouter from './routes/products.js'
import cartRouter    from './routes/cart.js'
import ordersRouter  from './routes/orders.js'
import adminRouter   from './routes/admin.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.get('/api/healthz', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth',     authRouter)
app.use('/api/products', productsRouter)
app.use('/api/cart',     cartRouter)
app.use('/api/orders',   ordersRouter)
app.use('/api/admin',    adminRouter)

app.listen(PORT, () => {
  console.log(`✅ Server running → http://localhost:${PORT}`)
})
