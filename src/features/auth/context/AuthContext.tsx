import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import {
  clearSession,
  getStoredEmail,
  getStoredRole,
  getStoredToken,
  resolveCurrentUser,
  storeSession,
  storeToken,
} from '../../jobs/services/jobsService'
import type { UserRole } from '../../jobs/types/jobTypes'
import { authService } from '../services/authService'
import type { LoginCredentials, SignupCredentials } from '../types/authTypes'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [role, setRole] = useState<UserRole | null>(() => getStoredRole())
  const [email, setEmail] = useState<string | null>(() => getStoredEmail())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const completeSession = useCallback(async (accessToken: string) => {
    storeToken(accessToken)
    const currentUser = await resolveCurrentUser()
    storeSession(accessToken, currentUser.role, currentUser.email)
    setToken(accessToken)
    setRole(currentUser.role)
    setEmail(currentUser.email)
  }, [])

  useEffect(() => {
    if (!token || email) {
      return
    }

    let isMounted = true

    async function hydrateUser() {
      try {
        const currentUser = await resolveCurrentUser()
        if (!isMounted) {
          return
        }
        storeSession(token!, currentUser.role, currentUser.email)
        setRole(currentUser.role)
        setEmail(currentUser.email)
      } catch {
        clearSession()
        if (isMounted) {
          setToken(null)
          setRole(null)
          setEmail(null)
        }
      }
    }

    void hydrateUser()

    return () => {
      isMounted = false
    }
  }, [email, token])

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await authService.login(credentials)
        await completeSession(response.accessToken)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to sign in right now.'
        setError(message)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    [completeSession],
  )

  const signup = useCallback(
    async (credentials: SignupCredentials) => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await authService.signup(credentials)
        await completeSession(response.accessToken)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to create account right now.'
        setError(message)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    [completeSession],
  )

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setRole(null)
    setEmail(null)
    setError(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      role,
      email,
      isLoading,
      error,
      isLoggedIn: Boolean(token && role),
      login,
      signup,
      logout,
    }),
    [token, role, email, isLoading, error, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
