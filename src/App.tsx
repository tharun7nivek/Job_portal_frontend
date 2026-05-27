import { BrowserRouter } from 'react-router-dom'

import AppRoutes from './app/routes/AppRoutes'
import NavBar from './app/ui/NavBar'
import './App.css'
import { useAuth } from './features/auth/hooks/useAuth'

function App() {
  const { isLoggedIn } = useAuth()

  return (
    <BrowserRouter>
      <NavBar />
      <AppRoutes isLoggedIn={isLoggedIn} />
    </BrowserRouter>
  )
}

export default App
