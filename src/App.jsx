import { useCallback, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import {
  clearAuthSession,
  getStoredAdmin,
  getStoredToken,
  setAuthSession,
} from './services/apiClient'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(getStoredToken())
  )
  const [admin, setAdmin] = useState(() => getStoredAdmin())

  const handleLogin = useCallback(({ token, admin: adminData }) => {
    setAuthSession({ token, admin: adminData })
    setAdmin(adminData)
    setIsAuthenticated(true)
  }, [])

  const handleLogout = useCallback(() => {
    clearAuthSession()
    setAdmin(null)
    setIsAuthenticated(false)
  }, [])

  const handleProfileUpdated = useCallback((updatedAdmin) => {
    setAuthSession({ admin: updatedAdmin })
    setAdmin(updatedAdmin)
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes
        isAuthenticated={isAuthenticated}
        admin={admin}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onProfileUpdated={handleProfileUpdated}
      />
    </BrowserRouter>
  )
}

export default App
