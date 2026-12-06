import { useCallback, useMemo, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { AuthContext } from './AuthContext.js'

function readStoredUser() {
  const savedUser = localStorage.getItem('nova_user')
  if (!savedUser) return null

  try {
    return JSON.parse(savedUser)
  } catch {
    localStorage.removeItem('nova_user')
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('nova_token'))
  const [user, setUser] = useState(readStoredUser)

  const saveSession = useCallback((session) => {
    localStorage.setItem('nova_token', session.token)
    localStorage.setItem('nova_user', JSON.stringify(session.user))
    setToken(session.token)
    setUser(session.user)
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    saveSession(data)
    return data.user
  }, [saveSession])

  const register = useCallback(async (details) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('nova_token')
    localStorage.removeItem('nova_user')
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ token, user, login, register, logout }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
