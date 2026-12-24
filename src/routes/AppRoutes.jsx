import { Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Categories from '../pages/Categories'
import Complaints from '../pages/Complaints'
import Dashboard from '../pages/Dashboard'
import Login from '../pages/Login'
import Notifications from '../pages/Notifications'
import OffersCoupons from '../pages/OffersCoupons'
import Orders from '../pages/Orders'
import Payments from '../pages/Payments'
import Products from '../pages/Products'
import Profile from '../pages/Profile'
import Refunds from '../pages/Refunds'
import Users from '../pages/Users'

function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return children
}

function AppRoutes({
  isAuthenticated,
  admin,
  onLogin,
  onLogout,
  onProfileUpdated,
}) {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={onLogin} />
          )
        }
      />

      <Route
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <AdminLayout admin={admin} onLogout={onLogout} />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/products" element={<Products />} />
        <Route path="/offers-coupons" element={<OffersCoupons />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/users" element={<Users />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route
          path="/profile"
          element={
            <Profile admin={admin} onProfileUpdated={onProfileUpdated} />
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
        }
      />
    </Routes>
  )
}

export default AppRoutes
