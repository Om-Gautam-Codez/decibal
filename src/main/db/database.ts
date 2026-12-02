import initSqlJs, { type Database as SqlJsDatabase } from 'sql.js'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { runMigrations } from './migrations'

let db: SqlJsDatabase | null = null
let dbPath: string = ''

function persistDatabase(): void {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  writeFileSync(dbPath, buffer)
}

export async function initDatabase(): Promise<SqlJsDatabase> {
  if (db) return db

  const userDataPath = app.getPath('userData')
  if (!existsSync(userDataPath)) {
    mkdirSync(userDataPath, { recursive: true })
  }

  dbPath = join(userDataPath, 'decibal.db')

  // Initialize sql.js with the wasm file location
  const SQL = await initSqlJs()

  // Load existing database or create new one
  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath)
    db = new SQL.Database(new Uint8Array(fileBuffer))
  } else {
    db = new SQL.Database()
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON;')

  // Run migrations
  runMigrations(db)

  // Persist initial database
  persistDatabase()

  return db
}

export function getDb(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database has not been initialized')
  }
  return db
}

export function saveDatabase(): void {
  persistDatabase()
}