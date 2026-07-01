import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null)
  const [loading,   setLoading]   = useState(true)

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('shop_token')
    if (!token) { setLoading(false); return }
    try {
      const me = await api.get('/auth/me')
      setUser(me)
    } catch {
      localStorage.removeItem('shop_token')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMe() }, [fetchMe])

  function login(token, userData) {
    localStorage.setItem('shop_token', token)
    setUser(userData)
  }

  function logout() {
    localStorage.removeItem('shop_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
