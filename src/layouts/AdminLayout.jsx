import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import ConfirmModal from '../components/common/ConfirmModal'
import Header from '../components/layout/Header'
import Sidebar from '../components/layout/Sidebar'
import { adminApi } from '../services/adminApiService'

function AdminLayout({ admin, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0)

  useEffect(() => {
    adminApi
      .getDashboard('30D')
      .then((data) => {
        if (typeof data?.pendingAlertsCount === 'number') {
          setPendingAlertsCount(data.pendingAlertsCount)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gradient-to-br from-[#fcf8f5] via-[#faf4ef] to-[#f6ede5] text-[#2b1d1b]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onRequestLogout={() => setLogoutModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          admin={admin}
          pendingAlertsCount={pendingAlertsCount}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-7">
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Confirm Logout"
        message="Are you sure you want to logout from the Outline Belle Admin Panel?"
        confirmLabel="Yes, Logout"
        cancelLabel="Cancel"
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={() => {
          setLogoutModalOpen(false)
          onLogout?.()
        }}
      />
    </div>
  )
}

export default AdminLayout
