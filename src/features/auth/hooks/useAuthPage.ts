import { useState } from 'react'

import { useAuth } from './useAuth'
import type { AuthMode, LoginCredentials, SignupCredentials } from '../types/authTypes'

interface UseAuthPageOptions {
  onAuthenticated: () => void
}

export function useAuthPage({ onAuthenticated }: UseAuthPageOptions) {
  const auth = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isSignup = mode === 'signup'

  function resetFeedback() {
    setErrorMessage(null)
  }

  function chooseMode(nextMode: AuthMode) {
    setMode(nextMode)
    resetFeedback()
  }

  async function handleAuth(credentials: LoginCredentials | SignupCredentials) {
    setIsSubmitting(true)
    resetFeedback()

    try {
      if (mode === 'signup') {
        const signupCredentials = credentials as SignupCredentials

        if (signupCredentials.password !== signupCredentials.confirmPassword) {
          throw new Error('Passwords do not match.')
        }

        await auth.signup(signupCredentials)
        setErrorMessage('Account created successfully.')
        onAuthenticated()
        return
      }

      const loginCredentials = credentials as LoginCredentials
      await auth.login(loginCredentials)
      setErrorMessage('Signed in successfully.')
      onAuthenticated()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : isSignup
            ? 'Unable to create account right now.'
            : 'Unable to sign in right now.'
      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    mode,
    email,
    password,
    confirmPassword,
    errorMessage: errorMessage ?? auth.error,
    isSubmitting: isSubmitting || auth.isLoading,
    isSignup,
    setEmail,
    setPassword,
    setConfirmPassword,
    chooseMode,
    handleAuth,
  }
}
