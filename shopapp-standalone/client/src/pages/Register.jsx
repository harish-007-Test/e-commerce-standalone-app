import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Check, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api from '../api'

const ALPHA_RE    = /^[A-Za-z]+$/
const COUNTRY_CODES = [
  { code: '+91', country: 'India',       digits: 10 },
  { code: '+1',  country: 'USA/Canada',  digits: 10 },
  { code: '+44', country: 'UK',          digits: 10 },
  { code: '+61', country: 'Australia',   digits: 9  },
  { code: '+81', country: 'Japan',       digits: 10 },
  { code: '+86', country: 'China',       digits: 11 },
  { code: '+49', country: 'Germany',     digits: 10 },
  { code: '+33', country: 'France',      digits: 9  },
  { code: '+92', country: 'Pakistan',    digits: 10 },
  { code: '+880', country: 'Bangladesh', digits: 10 },
]

function Rule({ met, text }) {
  return (
    <div className={`flex items-center gap-2 text-xs ${met ? 'text-green-600' : 'text-gray-400'}`}>
      {met ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} {text}
    </div>
  )
}

export default function Register() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    firstName: '', lastName: '', dateOfBirth: '', gender: '',
    phoneCountryCode: '+91', phoneNumber: '', country: '', address: '',
  })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const hasLen = form.password.length >= 8
  const hasUpr = /[A-Z]/.test(form.password)
  const hasNum = /\d/.test(form.password)
  const maxDob = (() => { const d = new Date(); d.setFullYear(d.getFullYear() - 13); return d.toISOString().split('T')[0] })()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.post('/auth/register', form)
      login(data.token, data.user)
      navigate('/')
    } catch (err) {
      setError(err.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const labelCls = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 to-white">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-600 text-white shadow-lg mb-4">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 mt-2">Join ShopApp and start shopping</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            {/* Personal Info */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>First Name *</label>
                  <input className="input" value={form.firstName} placeholder="John"
                    onChange={e => set('firstName', e.target.value.replace(/[^A-Za-z]/g, ''))} required />
                  <p className="text-xs text-gray-400 mt-1">Letters only</p>
                </div>
                <div>
                  <label className={labelCls}>Last Name *</label>
                  <input className="input" value={form.lastName} placeholder="Doe"
                    onChange={e => set('lastName', e.target.value.replace(/[^A-Za-z]/g, ''))} required />
                  <p className="text-xs text-gray-400 mt-1">Letters only</p>
                </div>
                <div>
                  <label className={labelCls}>Date of Birth *</label>
                  <input type="date" className="input" value={form.dateOfBirth} max={maxDob}
                    onChange={e => set('dateOfBirth', e.target.value)} required />
                  <p className="text-xs text-gray-400 mt-1">Must be at least 13 years old</p>
                </div>
                <div>
                  <label className={labelCls}>Gender *</label>
                  <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)} required>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Contact Info */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">Contact Information</h2>
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Email Address *</label>
                  <input type="email" className="input" value={form.email} placeholder="you@example.com"
                    onChange={e => set('email', e.target.value)} required autoComplete="email" />
                </div>

                <div>
                  <label className={labelCls}>Phone Number *</label>
                  <div className="flex gap-2">
                    <select className="input w-36 shrink-0" value={form.phoneCountryCode}
                      onChange={e => set('phoneCountryCode', e.target.value)}>
                      {COUNTRY_CODES.map(c => (
                        <option key={c.code} value={c.code}>{c.code} {c.country}</option>
                      ))}
                    </select>
                    <input type="tel" className="input flex-1" value={form.phoneNumber}
                      placeholder={form.phoneCountryCode === '+91' ? '9876543210' : 'Phone number'}
                      onChange={e => set('phoneNumber', e.target.value.replace(/[^\d\s\-().]/g, ''))} required />
                  </div>
                  {form.phoneCountryCode === '+91' && (
                    <p className="text-xs text-gray-400 mt-1">10-digit number starting with 6, 7, 8, or 9</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Country of Residence *</label>
                  <input className="input" value={form.country} placeholder="India"
                    onChange={e => set('country', e.target.value)} required />
                </div>

                <div>
                  <label className={labelCls}>Address *</label>
                  <textarea className="input resize-none" rows={3} value={form.address}
                    placeholder="123 Main Street, City, State, PIN"
                    onChange={e => set('address', e.target.value)} required />
                </div>
              </div>
            </section>

            {/* Security */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">Security</h2>
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Password *</label>
                  <input type="password" className="input" value={form.password} placeholder="Create a strong password"
                    onChange={e => set('password', e.target.value)} required autoComplete="new-password" />
                  {form.password.length > 0 && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg space-y-1">
                      <Rule met={hasLen} text="At least 8 characters" />
                      <Rule met={hasUpr} text="One uppercase letter" />
                      <Rule met={hasNum} text="One number" />
                    </div>
                  )}
                </div>
                <div>
                  <label className={labelCls}>Confirm Password *</label>
                  <input type="password" className="input" value={form.confirmPassword} placeholder="Repeat your password"
                    onChange={e => set('confirmPassword', e.target.value)} required autoComplete="new-password" />
                </div>
              </div>
            </section>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
