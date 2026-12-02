import { useState } from 'react'
import type { AuthResult } from '../../../shared/types'
import { Button } from '../components/common/Button'
import { Input } from '../components/common/Input'

interface AuthPageProps {
  onRegister: (params: { name: string; phone: string; email: string; password: string }) => Promise<AuthResult>
  onLogin: (name: string, password: string) => Promise<AuthResult>
}

export function AuthPage({ onRegister, onLogin }: AuthPageProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (mode === 'register') {
        const result = await onRegister(form)
        if (!result.success) {
          setError(result.error)
        }
      } else {
        const result = await onLogin(form.name, form.password)
        if (!result.success) {
          setError(result.error)
        }
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <h1 className="auth-title">Decibal</h1>
        <p className="auth-subtitle">Local Desktop Music Player</p>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
            type="button"
          >
            Log In
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <>
              <Input
                label="Name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                required
              />
              <Input
                label="Phone (+91)"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
                pattern="\d{10}"
                title="Exactly 10 digits"
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </>
          )}
          {mode === 'login' && (
            <Input
              label="Name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              required
            />
          )}
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Your password'}
            minLength={mode === 'register' ? 8 : undefined}
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'register' ? 'Create Account' : 'Log In'}
          </Button>
        </form>

        <p className="auth-hint">
          {mode === 'register' ? 'Sign In creates a new local account.' : 'Log In with your existing account.'}
        </p>
      </div>
    </div>
  )
}