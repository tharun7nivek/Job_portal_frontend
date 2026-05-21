import { Navigate, Route, Routes } from 'react-router-dom'

import AuthPage from '../../features/auth/components/AuthPage'
import JobsPage from '../../features/jobs/components/JobsPage'
import ProtectedRoute from './ProtectedRoute'

interface AppRoutesProps {
  isLoggedIn: boolean
}

export default function AppRoutes({ isLoggedIn }: AppRoutesProps) {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/" element={<Navigate to={isLoggedIn ? '/jobs' : '/auth'} replace />} />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <JobsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={isLoggedIn ? '/jobs' : '/auth'} replace />} />
    </Routes>
  )
}
