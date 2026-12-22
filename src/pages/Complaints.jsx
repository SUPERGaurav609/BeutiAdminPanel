import { useEffect, useState } from 'react'
import { CheckCircle2, Eye, Search } from 'lucide-react'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import { TableSkeleton } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

function Complaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [viewComplaint, setViewComplaint] = useState(null)

  useEffect(() => {
    adminApi
      .getComplaints()
      .then((data) => setComplaints(data || []))
      .catch((err) => setError(err.message || 'Failed to load complaints'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id, nextStatus) => {
    try {
      const updated = await adminApi.updateComplaintStatus(id, nextStatus)
      setComplaints((prev) => prev.map((c) => (c._id === id ? updated : c)))
      if (viewComplaint?._id === id) setViewComplaint(updated)
    } catch (err) {
      setError(err.message || 'Failed to update complaint')
    }
  }

  const filtered = complaints.filter((c) => {
    const q = search.toLowerCase()
    const matchesSearch =
      (c.subject || '').toLowerCase().includes(q) ||
      (c.customerName || '').toLowerCase().includes(q) ||
      (c.ticketId || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.message || '').toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Enquiries"
        subtitle="Track website contact enquiries and customer support requests."
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f3ebe3] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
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
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7c6f68]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search enquiries..."
              className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs focus:border-[#7c0a16] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Enquiry ID</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Name</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Email &amp; Phone</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Subject</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Message</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Date</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#6e0914]">
                        {item.ticketId}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b]">
                        {item.customerName}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#4b3c38]">
                        <div className="text-xs font-medium text-[#2b1d1b]">
                          {item.email || '—'}
                        </div>
                        <div className="text-[11px] text-[#7c6f68]">
                          {item.phone || item.orderNumber || '—'}
                        </div>
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3.5 font-medium text-[#2b1d1b]">
                        {item.subject}
                      </td>
                      <td className="max-w-[240px] truncate px-4 py-3.5 text-[#5e4d47]">
                        {item.message || '—'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {new Date(item.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: '2-digit',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewComplaint(item)}
                            aria-label={`View ${item.ticketId}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {item.status !== 'Resolved' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(item._id, 'Resolved')}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#6e0914] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-110"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Resolve</span>
                            </button>
                          )}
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

      {/* View & Update Complaint Modal */}
      <FormModal
        isOpen={Boolean(viewComplaint)}
        title={`Enquiry ${viewComplaint?.ticketId || ''}`}
        subtitle={`${viewComplaint?.customerName || ''} • ${viewComplaint?.email || viewComplaint?.orderNumber || ''}`}
        onClose={() => setViewComplaint(null)}
      >
        {viewComplaint && (
          <div className="space-y-4 text-xs sm:text-sm">
            {(viewComplaint.email || viewComplaint.phone) && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#eee4da] bg-white p-4 sm:grid-cols-2">
                {viewComplaint.email && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#7c6f68]">Email</p>
                    <p className="mt-0.5 font-medium text-[#2b1d1b]">{viewComplaint.email}</p>
                  </div>
                )}
                {viewComplaint.phone && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#7c6f68]">Phone</p>
                    <p className="mt-0.5 font-medium text-[#2b1d1b]">{viewComplaint.phone}</p>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-[#eee4da] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#7c6f68]">Subject</p>
              <p className="mt-1 font-semibold text-[#2b1d1b]">{viewComplaint.subject}</p>
              {viewComplaint.message && (
                <>
                  <p className="mt-3 text-[11px] font-semibold text-[#7c6f68]">Message</p>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#4b3c38]">
                    {viewComplaint.message}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[#4b3c38]">Update Status</span>
              <select
                value={viewComplaint.status}
                onChange={(e) => updateStatus(viewComplaint._id, e.target.value)}
                className="cursor-pointer rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs font-semibold text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  )
}

export default Complaints
