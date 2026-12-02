import { useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/auth'
import type { User } from '../../../shared/types'

interface AuthState {
  user: User | null
  sessionToken: string | null
  isLoading: boolean
  error: string | null
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    sessionToken: null,
    isLoading: true,
    error: null
  })

  useEffect(() => {
    // On mount, try to restore session
    const token = localStorage.getItem('decibal_session')
    if (token) {
      authApi
        .checkSession(token)
        .then((result) => {
          if (result.success) {
            setState({
              user: result.user,
              sessionToken: token,
              isLoading: false,
              error: null
            })
          } else {
            localStorage.removeItem('decibal_session')
            setState({ user: null, sessionToken: null, isLoading: false, error: null })
          }
        })
        .catch(() => {
          setState({ user: null, sessionToken: null, isLoading: false, error: 'Failed to restore session' })
        })
    } else {
      setState({ user: null, sessionToken: null, isLoading: false, error: null })
    }
  }, [])

  const register = useCallback(async (params: { name: string; phone: string; email: string; password: string }) => {
    const result = await authApi.register(params)
    if (result.success) {
      localStorage.setItem('decibal_session', result.sessionToken)
      setState({ user: result.user, sessionToken: result.sessionToken, isLoading: false, error: null })
    }
    return result
  }, [])

  const login = useCallback(async (name: string, password: string) => {
    const result = await authApi.login({ name, password })
    if (result.success) {
      localStorage.setItem('decibal_session', result.sessionToken)
      setState({ user: result.user, sessionToken: result.sessionToken, isLoading: false, error: null })
    }
    return result
  }, [])

  const logout = useCallback(async () => {
    if (state.sessionToken) {
      await authApi.logout(state.sessionToken)
    }
    localStorage.removeItem('decibal_session')
    setState({ user: null, sessionToken: null, isLoading: false, error: null })
  }, [state.sessionToken])

  const signout = useCallback(async () => {
    if (state.sessionToken) {
      await authApi.signout(state.sessionToken)
    }
    localStorage.removeItem('decibal_session')
    setState({ user: null, sessionToken: null, isLoading: false, error: null })
  }, [state.sessionToken])

  return {
    user: state.user,
    sessionToken: state.sessionToken,
    isLoading: state.isLoading,
    error: state.error,
    register,
    login,
    logout,
    signout
  }
}