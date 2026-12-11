import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authApi } from '../../api/endpoints'
import { onUnauthorized, tokenStore } from '../../api/client'

import { AuthContext } from './authContext'

/**
 * Holds the signed-in user. On load, a stored token is verified with /auth/me before anything
 * protected renders (status: 'loading' → 'authenticated' | 'anonymous').
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (tokenStore.get() ? 'loading' : 'anonymous'))

  const logout = useCallback(() => {
    tokenStore.clear()
    queryClient.clear() // never show one user's cached data to the next
    setUser(null)
    setStatus('anonymous')
  }, [queryClient])

  useEffect(() => {
    onUnauthorized(logout)
    if (status !== 'loading') return
    authApi
      .me()
      .then((me) => {
        setUser(me)
        setStatus('authenticated')
      })
      .catch(logout)
  }, [status, logout])

  const signIn = useCallback(({ token, user: me }) => {
    tokenStore.set(token)
    setUser(me)
    setStatus('authenticated')
  }, [])

  const value = useMemo(() => ({ user, status, signIn, logout }), [user, status, signIn, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
