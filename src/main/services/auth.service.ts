import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import { SESSION_DURATION_DAYS, PHONE_COUNTRY_CODE } from '../../shared/constants'
import type { AuthResult, User } from '../../shared/types'
import {
  createUser,
  getUserById,
  getUserByName,
  getUserWithPassword,
  deleteUser
} from '../db/repositories/user.repository'
import {
  createSession,
  getSession,
  deleteSession,
  deleteSessionsForUser
} from '../db/repositories/session.repository'

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex')
}

function generateSalt(): string {
  return randomBytes(16).toString('hex')
}

function generateSessionToken(): string {
  return randomBytes(32).toString('hex')
}

function validatePhone(phone: string): boolean {
  return /^\d{10}$/.test(phone)
}

function validatePassword(password: string): boolean {
  return password.length >= 8
}

export function register(params: {
  name: string
  phone: string
  email: string
  password: string
}): AuthResult {
  const { name, phone, email, password } = params

  if (!name || name.trim().length === 0) {
    return { success: false, error: 'Name is required' }
  }
  if (!validatePhone(phone)) {
    return { success: false, error: 'Phone number must be exactly 10 digits' }
  }
  if (!email || !email.includes('@')) {
    return { success: false, error: 'A valid email is required' }
  }
  if (!validatePassword(password)) {
    return { success: false, error: 'Password must be at least 8 characters' }
  }

  const existing = getUserByName(name.trim())
  if (existing) {
    return { success: false, error: 'An account with this name already exists' }
  }

  const salt = generateSalt()
  const password_hash = hashPassword(password, salt)

  const user = createUser({
    name: name.trim(),
    phone: `${PHONE_COUNTRY_CODE}${phone}`,
    email: email.trim(),
    password_hash,
    password_salt: salt
  })

  const token = generateSessionToken()
  const expires_at = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  createSession({ token, user_id: user.id, expires_at })

  return { success: true, user, sessionToken: token }
}

export function login(name: string, password: string): AuthResult {
  if (!name || !password) {
    return { success: false, error: 'Name and password are required' }
  }

  const userWithPassword = getUserWithPassword(name.trim())
  if (!userWithPassword) {
    return { success: false, error: 'Invalid name or password' }
  }

  const hash = hashPassword(password, userWithPassword.password_salt)
  const storedHash = Buffer.from(userWithPassword.password_hash, 'hex')
  const providedHash = Buffer.from(hash, 'hex')

  if (storedHash.length !== providedHash.length || !timingSafeEqual(storedHash, providedHash)) {
    return { success: false, error: 'Invalid name or password' }
  }

  const token = generateSessionToken()
  const expires_at = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  createSession({ token, user_id: userWithPassword.id, expires_at })

  const user: User = {
    id: userWithPassword.id,
    name: userWithPassword.name,
    phone: userWithPassword.phone,
    email: userWithPassword.email,
    created_at: userWithPassword.created_at
  }

  return { success: true, user, sessionToken: token }
}

export function checkSession(token: string): AuthResult | { success: false; error: string } {
  if (!token) {
    return { success: false, error: 'No session token' }
  }

  const session = getSession(token)
  if (!session) {
    return { success: false, error: 'Session not found' }
  }

  if (new Date(session.expires_at) <= new Date()) {
    deleteSession(token)
    return { success: false, error: 'Session expired' }
  }

  const user = getUserById(session.user_id)
  if (!user) {
    return { success: false, error: 'User not found' }
  }

  return { success: true, user, sessionToken: token }
}

export function logout(token: string): void {
  deleteSession(token)
}

export function signout(token: string): void {
  const session = getSession(token)
  if (session) {
    deleteSessionsForUser(session.user_id)
    deleteUser(session.user_id)
  }
}