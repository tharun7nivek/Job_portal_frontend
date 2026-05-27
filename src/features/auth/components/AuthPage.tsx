import { useNavigate } from 'react-router-dom'

import AuthPanel from './AuthPanel'
import { useAuthPage } from '../hooks/useAuthPage'

export default function AuthPage() {
  const navigate = useNavigate()
  const authPage = useAuthPage({
    onAuthenticated: () => navigate('/jobs', { replace: true }),
  })

  return (
    <main className="auth-page">
      <section className="auth-hero" aria-label="Job portal authentication information">
        <div className="brand-pill">Job Portal</div>
        <h1>Create an account or sign in to our organization's career portal.</h1>
      </section>

      <AuthPanel
        mode={authPage.mode}
        email={authPage.email}
        password={authPage.password}
        confirmPassword={authPage.confirmPassword}
        errorMessage={authPage.errorMessage}
        isSubmitting={authPage.isSubmitting}
        isSignup={authPage.isSignup}
        onModeChange={authPage.chooseMode}
        onEmailChange={authPage.setEmail}
        onPasswordChange={authPage.setPassword}
        onConfirmPasswordChange={authPage.setConfirmPassword}
        onSubmit={authPage.handleAuth}
      />
    </main>
  )
}
