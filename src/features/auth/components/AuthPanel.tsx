import AuthForm from './AuthForm.tsx'
import type { AuthMode, LoginCredentials, SignupCredentials } from '../types/authTypes'

interface AuthPanelProps {
  mode: AuthMode
  email: string
  password: string
  confirmPassword: string
  errorMessage: string | null
  isSubmitting: boolean
  isSignup: boolean
  onModeChange: (mode: AuthMode) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onSubmit: (credentials: LoginCredentials | SignupCredentials) => Promise<void>
}

export default function AuthPanel({
  mode,
  email,
  password,
  confirmPassword,
  errorMessage,
  isSubmitting,
  isSignup,
  onModeChange,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: AuthPanelProps) {
  const successMessage = errorMessage === 'Signed in successfully.' || errorMessage === 'Account created successfully.'

  return (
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
          onClick={() => onModeChange('login')}
        >
          Log in
        </button>
        <button
          type="button"
          className={mode === 'signup' ? 'auth-tab is-active' : 'auth-tab'}
          onClick={() => onModeChange('signup')}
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
        onEmailChange={onEmailChange}
        onPasswordChange={onPasswordChange}
        onConfirmPasswordChange={onConfirmPasswordChange}
        onSubmit={onSubmit}
      />

      {successMessage ? (
        <div className="success-card">
          <span className="success-label">{isSignup ? 'Account ready' : 'Signed in'}</span>
          <p>{errorMessage}</p>
        </div>
      ) : null}
    </section>
  )
}
