import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, ShoppingCart, LogOut, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-primary-600 text-lg">
          <ShoppingBag className="h-6 w-6" />
          ShopApp
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-4 text-sm font-medium text-gray-600">
          <Link to="/"        className="hover:text-primary-600 transition-colors">Home</Link>
          <Link to="/products" className="hover:text-primary-600 transition-colors">Products</Link>
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/cart"
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-primary-600 transition-colors"
                title="Cart"
              >
                <ShoppingCart className="h-5 w-5" />
              </Link>
              <Link to="/orders" className="hidden sm:block text-sm text-gray-600 hover:text-primary-600 transition-colors">
                Orders
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-700"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <span className="hidden sm:block text-sm text-gray-500">{user.email}</span>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-colors"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">Login</Link>
              <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
