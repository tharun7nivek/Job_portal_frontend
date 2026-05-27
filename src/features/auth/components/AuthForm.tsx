import type { FormEvent } from 'react'

import type { AuthMode, LoginCredentials, SignupCredentials } from '../types/authTypes'

interface AuthFormProps {
  mode: AuthMode
  email: string
  password: string
  confirmPassword: string
  errorMessage: string | null
  isSubmitting: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onSubmit: (credentials: LoginCredentials | SignupCredentials) => Promise<void>
}

export default function AuthForm({
  mode,
  email,
  password,
  confirmPassword,
  errorMessage,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: AuthFormProps) {
  const isSignup = mode === 'signup'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSignup) {
      await onSubmit({ email, password, confirmPassword })
      return
    }

    await onSubmit({ email, password })
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Email address</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
        />
      </label>

      <label className="field">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          placeholder={isSignup ? 'Create a strong password' : 'Your password'}
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          required
        />
      </label>

      {isSignup ? (
        <label className="field">
          <span>Confirm password</span>
          <input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(event) => onConfirmPasswordChange(event.target.value)}
            required
          />
        </label>
      ) : null}

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <button type="submit" className="primary-button" disabled={isSubmitting}>
        {isSubmitting ? (isSignup ? 'Creating account...' : 'Signing in...') : isSignup ? 'Create account' : 'Sign in'}
      </button>
    </form>
  )
}
