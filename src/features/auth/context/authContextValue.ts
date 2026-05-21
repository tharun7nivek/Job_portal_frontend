import { createContext } from 'react'

import type { UserRole } from '../../jobs/types/jobTypes'
import type { LoginCredentials, SignupCredentials } from '../types/authTypes'

export interface AuthContextValue {
  token: string | null
  role: UserRole | null
  email: string | null
  isLoading: boolean
  error: string | null
  isLoggedIn: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  signup: (credentials: SignupCredentials) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
