import { randomUUID } from 'crypto'
import { getDb, saveDatabase } from '../database'
import type { User } from '../../../shared/types'

interface CreateUserParams {
  name: string
  phone: string
  email: string
  password_hash: string
  password_salt: string
}

interface UserRow {
  id: string
  name: string
  phone: string
  email: string
  created_at: string
}

interface UserWithPasswordRow extends UserRow {
  password_hash: string
  password_salt: string
}

export function createUser(params: CreateUserParams): User {
  const db = getDb()
  const id = randomUUID()
  const now = new Date().toISOString()

  db.run(
    `INSERT INTO users (id, name, phone, email, password_hash, password_salt, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, params.name, params.phone, params.email, params.password_hash, params.password_salt, now]
  )

  saveDatabase()

  return {
    id,
    name: params.name,
    phone: params.phone,
    email: params.email,
    created_at: now
  }
}

export function getUserByName(name: string): User | null {
  const db = getDb()
  const stmt = db.prepare('SELECT id, name, phone, email, created_at FROM users WHERE name = ?')
  stmt.bind([name])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as UserRow
    stmt.free()
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      created_at: row.created_at
    }
  }

  stmt.free()
  return null
}

export function getUserById(id: string): User | null {
  const db = getDb()
  const stmt = db.prepare('SELECT id, name, phone, email, created_at FROM users WHERE id = ?')
  stmt.bind([id])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as UserRow
    stmt.free()
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      created_at: row.created_at
    }
  }

  stmt.free()
  return null
}

export function getUserWithPassword(name: string): (User & { password_hash: string; password_salt: string }) | null {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, name, phone, email, created_at, password_hash, password_salt FROM users WHERE name = ?'
  )
  stmt.bind([name])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as UserWithPasswordRow
    stmt.free()
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      created_at: row.created_at,
      password_hash: row.password_hash,
      password_salt: row.password_salt
    }
  }

  stmt.free()
  return null
}

export function deleteUser(id: string): void {
  const db = getDb()
  db.run('DELETE FROM users WHERE id = ?', [id])
  saveDatabase()
}