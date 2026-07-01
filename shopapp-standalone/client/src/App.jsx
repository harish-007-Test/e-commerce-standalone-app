import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import Layout          from './components/Layout'
import ProtectedRoute  from './components/ProtectedRoute'

import Home          from './pages/Home'
import Products      from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart          from './pages/Cart'
import Checkout      from './pages/Checkout'
import Orders        from './pages/Orders'
import Login         from './pages/Login'
import Register      from './pages/Register'
import Admin         from './pages/Admin'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/"           element={<Home />} />
            <Route path="/products"   element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/login"      element={<Login />} />
            <Route path="/register"   element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/cart"     element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders"   element={<Orders />} />
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin"    element={<Admin />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
