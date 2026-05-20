import { useState } from 'react'

import AuthForm from '../../features/auth/components/AuthForm.tsx'
import { login, signup } from '../../features/auth/api/authApi'
import type { AuthMode, LoginCredentials, SignupCredentials } from '../../features/auth/types'

export default function LoginPage() {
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

  async function handleAuth(credentials: LoginCredentials | SignupCredentials) {
    setIsSubmitting(true)
    resetFeedback()

    try {
      if (mode === 'signup') {
        const signupCredentials = credentials as SignupCredentials

        if (signupCredentials.password !== signupCredentials.confirmPassword) {
          throw new Error('Passwords do not match.')
        }

        const response = await signup(signupCredentials)
        window.localStorage.setItem('job_portal_access_token', response.accessToken)
        setErrorMessage('Account created successfully.')
        return
      }

      const loginCredentials = credentials as LoginCredentials
      const response = await login(loginCredentials)
      window.localStorage.setItem('job_portal_access_token', response.accessToken)
      setErrorMessage('Signed in successfully.')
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

  return (
    <main className="auth-page">
      <section className="auth-hero" aria-label="Job portal authentication information">
        <div className="brand-pill">Job Portal</div>
        <h1>Create an account or sign in to our organization's career portal.</h1>
      </section>

      <section className="auth-panel" aria-label="Authentication form">
        <div className="panel-header">
          <p className="eyebrow">{isSignup ? 'Start here' : 'Welcome back'}</p>
          <h2>{isSignup ? 'Create account' : 'Log in'}</h2>
          <p className="panel-copy">
            {isSignup
              ? 'Create a new user account with your email and a password.'
              : 'Enter the email and password registered in the auth service.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            className={mode === 'login' ? 'auth-tab is-active' : 'auth-tab'}
            onClick={() => {
              setMode('login')
              resetFeedback()
            }}
          >
            Log in
          </button>
          <button
            type="button"
            className={mode === 'signup' ? 'auth-tab is-active' : 'auth-tab'}
            onClick={() => {
              setMode('signup')
              resetFeedback()
            }}
          >
            Create account
          </button>
        </div>

        <AuthForm
          mode={mode}
          email={email}
          password={password}
          confirmPassword={confirmPassword}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onConfirmPasswordChange={setConfirmPassword}
          onSubmit={handleAuth}
        />

        {errorMessage && (errorMessage === 'Signed in successfully.' || errorMessage === 'Account created successfully.') ? (
          <div className="success-card">
            <span className="success-label">{isSignup ? 'Account ready' : 'Signed in'}</span>
            <p>{errorMessage}</p>
          </div>
        ) : null}
      </section>
    </main>
  )
}
