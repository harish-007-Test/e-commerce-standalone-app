import { Router } from 'express'
import bcrypt from 'bcrypt'
import { query } from '../lib/db.js'
import { signToken, requireAuth } from '../lib/auth.js'

const router = Router()

const EMAIL_RE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ALPHA_RE    = /^[A-Za-z]+$/
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

const PHONE_RULES = {
  '+91': { digits: 10, label: 'India' },
  '+1':  { digits: 10, label: 'USA/Canada' },
  '+44': { digits: 10, label: 'United Kingdom' },
  '+61': { digits: 9,  label: 'Australia' },
  '+81': { digits: 10, label: 'Japan' },
  '+86': { digits: 11, label: 'China' },
  '+49': { digits: 10, label: 'Germany' },
  '+33': { digits: 9,  label: 'France' },
}

function validatePhone(code, number) {
  const digits = number.replace(/\D/g, '')
  const rule   = PHONE_RULES[code]
  if (!rule) {
    if (digits.length < 7 || digits.length > 15) return 'Phone number must be 7–15 digits.'
    return null
  }
  if (digits.length !== rule.digits) return `Phone must be exactly ${rule.digits} digits for ${rule.label}.`
  if (code === '+91' && !/^[6-9]/.test(digits)) return 'Indian numbers must start with 6, 7, 8, or 9.'
  return null
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const {
    email, password, confirmPassword,
    firstName, lastName, dateOfBirth, gender,
    phoneCountryCode, phoneNumber,
    country, address,
  } = req.body

  if (!email || !EMAIL_RE.test(email))           return res.status(400).json({ error: 'Invalid email address.' })
  if (!PASSWORD_RE.test(password || ''))         return res.status(400).json({ error: 'Password must be 8+ chars, 1 uppercase, 1 number, and 1 special character.' })
  if (password !== confirmPassword)              return res.status(400).json({ error: 'Passwords do not match.' })
  if (!firstName || !ALPHA_RE.test(firstName.trim())) return res.status(400).json({ error: 'First name must contain only letters.' })
  if (!lastName  || !ALPHA_RE.test(lastName.trim()))  return res.status(400).json({ error: 'Last name must contain only letters.' })
  if (!dateOfBirth)                              return res.status(400).json({ error: 'Date of birth is required.' })

  const age = Math.floor((Date.now() - new Date(dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
  if (age < 13)                                  return res.status(400).json({ error: 'You must be at least 13 to register.' })

  const validGenders = ['male', 'female', 'other', 'prefer_not_to_say']
  if (!validGenders.includes(gender))            return res.status(400).json({ error: 'Please select a valid gender.' })
  if (!phoneCountryCode || !phoneNumber)         return res.status(400).json({ error: 'Phone number and country code are required.' })

  const phoneErr = validatePhone(phoneCountryCode, phoneNumber)
  if (phoneErr)                                  return res.status(400).json({ error: phoneErr })
  if (!country || country.trim().length < 2)     return res.status(400).json({ error: 'Country of residence is required.' })
  if (!address  || address.trim().length < 5)    return res.status(400).json({ error: 'Address must be at least 5 characters.' })

  const { rows: existing } = await query('SELECT id FROM users WHERE email = $1', [email])
  if (existing.length)                           return res.status(409).json({ error: 'Email already registered.' })

  const hash = await bcrypt.hash(password, 12)
  const { rows } = await query(
    `INSERT INTO users
      (email, password_hash, role, first_name, last_name, date_of_birth, gender,
       phone_country_code, phone_number, country, address)
     VALUES ($1,$2,'user',$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING id, email, role, created_at`,
    [
      email, hash,
      firstName.trim(), lastName.trim(), dateOfBirth, gender,
      phoneCountryCode, phoneNumber.replace(/\D/g, ''),
      country.trim(), address.trim(),
    ]
  )
  const user  = rows[0]
  const token = signToken({ userId: user.id, email: user.email, role: user.role })
  res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at } })
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' })

  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email])
  const user = rows[0]
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' })

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) return res.status(401).json({ error: 'Invalid email or password.' })

  const token = signToken({ userId: user.id, email: user.email, role: user.role })
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at } })
})

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await query(
    'SELECT id, email, role, created_at FROM users WHERE id = $1',
    [req.user.userId]
  )
  if (!rows[0]) return res.status(401).json({ error: 'User not found.' })
  const u = rows[0]
  res.json({ id: u.id, email: u.email, role: u.role, createdAt: u.created_at })
})

export default router
