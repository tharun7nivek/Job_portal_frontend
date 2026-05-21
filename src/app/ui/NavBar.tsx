import { Link, NavLink } from 'react-router-dom'

import { useAuth } from '../../features/auth/hooks/useAuth'

export default function NavBar() {
  const { isLoggedIn, email, logout } = useAuth()

  return (
    <nav className="app-nav" aria-label="Primary navigation">
      <Link to={isLoggedIn ? '/jobs' : '/auth'} className="app-logo">
        Job Portal
      </Link>

      <div className="app-nav-actions">
        {isLoggedIn ? (
          <>
            <NavLink to="/jobs" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
              Jobs
            </NavLink>
            {email ? <span className="role-chip identity-chip">{email}</span> : null}
            <button type="button" className="secondary-button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/auth" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
            Sign in
          </NavLink>
        )}
      </div>
    </nav>
  )
}
