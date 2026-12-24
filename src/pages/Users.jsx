import { useEffect, useState } from 'react'
import { Eye, Globe, Search, ShieldBan, ShieldCheck, Smartphone } from 'lucide-react'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import { TableSkeleton } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState('All')
  const [viewUser, setViewUser] = useState(null)

  useEffect(() => {
    adminApi
      .getUsers()
      .then((data) => setUsers(data || []))
      .catch((err) => setError(err.message || 'Failed to load customers'))
      .finally(() => setLoading(false))
  }, [])

  const toggleBlock = async (id) => {
    try {
      const updated = await adminApi.toggleUserStatus(id)
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id
            ? { ...u, isActive: updated.isActive, status: updated.status }
            : u
        )
      )
      if (viewUser?._id === id) {
        setViewUser((prev) => ({
          ...prev,
          isActive: updated.isActive,
          status: updated.status,
        }))
      }
    } catch (err) {
      setError(err.message || 'Failed to update customer status')
    }
  }

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || '').includes(search)
    const matchesStatus = statusFilter === 'All' || u.status === statusFilter
    const userSource = (u.source || 'web').toLowerCase()
    const matchesSource =
      sourceFilter === 'All' || userSource === sourceFilter.toLowerCase()
    return matchesSearch && matchesStatus && matchesSource
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Users / Customers"
        subtitle="Manage registered customers, order history, and account access."
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f3ebe3] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Active', 'Blocked'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-[#6e0914] text-white'
                    : 'bg-[#f6efe8] text-[#6c6059] hover:text-[#2b1d1b]'
                }`}
              >
                {st}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-[#e6dad0]" />
            {['All', 'Web', 'App'].map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  sourceFilter === src
                    ? 'bg-[#2b1d1b] text-white'
                    : 'bg-[#f6efe8] text-[#6c6059] hover:text-[#2b1d1b]'
                }`}
              >
                {src === 'All' ? 'All Platforms' : src}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7c6f68]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or phone..."
              className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs focus:border-[#7c0a16] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={6} hasThumb />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Phone &amp; Email
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Platform</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Total Orders</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Total Spent</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((user) => (
                    <tr key={user._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#2b1d1b]">
                        {user.name}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#2b1d1b] tabular-nums">
                          {user.phone ? `+91 ${user.phone}` : 'No Phone'}
                        </p>
                        {user.email && !user.email.endsWith('@phone.outlinebelle.local') ? (
                          <p className="text-[11px] text-[#7c6f68]">{user.email}</p>
                        ) : (
                          <span className="mt-0.5 inline-block rounded bg-[#fef3c7] px-1.5 py-0.5 text-[10px] font-semibold text-[#92400e]">
                            Profile Setup Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {(user.source || 'web') === 'app' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#f2cfd4] bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#6e0914]">
                            <Smartphone className="h-3 w-3" />
                            App
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">
                            <Globe className="h-3 w-3" />
                            Web
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b] tabular-nums">
                        {user.ordersCount ?? 0}
                      </td>
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#6e0914] tabular-nums">
                        ₹{Number(user.totalSpent || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewUser(user)}
                            aria-label={`View ${user.name}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBlock(user._id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#4b3c38] transition hover:border-[#7c0a16] hover:text-[#7c0a16]"
                          >
                            {user.status === 'Active' ? (
                              <>
                                <ShieldBan className="h-3.5 w-3.5" />
                                <span>Block</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>Unblock</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Customer Modal */}
      <FormModal
        isOpen={Boolean(viewUser)}
        title={viewUser?.name || 'Customer Details'}
        subtitle={
          viewUser?.email && !viewUser.email.endsWith('@phone.outlinebelle.local')
            ? viewUser.email
            : 'Phone OTP Customer'
        }
        onClose={() => setViewUser(null)}
      >
        {viewUser && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee4da] bg-white p-4">
              <div>
                <p className="text-[#7c6f68]">Phone</p>
                <p className="font-semibold text-[#2b1d1b]">
                  {viewUser.phone ? `+91 ${viewUser.phone}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Email</p>
                <p className="font-semibold text-[#2b1d1b]">
                  {viewUser.email && !viewUser.email.endsWith('@phone.outlinebelle.local')
                    ? viewUser.email
                    : 'Profile Setup Pending'}
                </p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Account Status</p>
                <StatusBadge status={viewUser.status} />
              </div>
              <div>
                <p className="text-[#7c6f68]">Platform</p>
                <p className="font-semibold text-[#2b1d1b] uppercase">
                  {viewUser.source || 'web'}
                </p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Total Orders</p>
                <p className="font-semibold text-[#2b1d1b]">{viewUser.ordersCount ?? 0}</p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Total Spent</p>
                <p className="font-bold text-[#6e0914]">
                  ₹{Number(viewUser.totalSpent || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => toggleBlock(viewUser._id)}
                className="cursor-pointer rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-4 py-2 text-xs font-semibold text-white"
              >
                {viewUser.status === 'Active' ? 'Block Customer' : 'Unblock Customer'}
              </button>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  )
}

export default Users
