import { getDb, saveDatabase } from '../database'
import type { Session } from '../../../shared/types'

interface CreateSessionParams {
  token: string
  user_id: string
  expires_at: string
}

interface SessionRow {
  token: string
  user_id: string
  created_at: string
  expires_at: string
}

export function createSession(params: CreateSessionParams): Session {
  const db = getDb()
  const created_at = new Date().toISOString()

  db.run(
    `INSERT INTO sessions (token, user_id, created_at, expires_at)
     VALUES (?, ?, ?, ?)`,
    [params.token, params.user_id, created_at, params.expires_at]
  )

  saveDatabase()

  return {
    token: params.token,
    user_id: params.user_id,
    created_at,
    expires_at: params.expires_at
  }
}

export function getSession(token: string): Session | null {
  const db = getDb()
  const stmt = db.prepare('SELECT token, user_id, created_at, expires_at FROM sessions WHERE token = ?')
  stmt.bind([token])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SessionRow
    stmt.free()
    return {
      token: row.token,
      user_id: row.user_id,
      created_at: row.created_at,
      expires_at: row.expires_at
    }
  }

  stmt.free()
  return null
}

export function deleteSession(token: string): void {
  const db = getDb()
  db.run('DELETE FROM sessions WHERE token = ?', [token])
  saveDatabase()
}

export function deleteSessionsForUser(user_id: string): void {
  const db = getDb()
  db.run('DELETE FROM sessions WHERE user_id = ?', [user_id])
  saveDatabase()
}