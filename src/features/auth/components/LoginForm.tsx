import type { FormEvent } from 'react'

import type { LoginCredentials } from '../types/authTypes'

interface LoginFormProps {
  email: string
  password: string
  errorMessage: string | null
  isSubmitting: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (credentials: LoginCredentials) => Promise<void>
}

export default function LoginForm({
  email,
  password,
  errorMessage,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: LoginFormProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSubmit({ email, password })
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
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
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          required
        />
      </label>

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <button type="submit" className="primary-button" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}
