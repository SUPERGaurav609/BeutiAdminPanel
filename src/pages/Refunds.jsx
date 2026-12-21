import { useEffect, useState } from 'react'
import { Check, Eye, Loader2, Search, X } from 'lucide-react'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

function Refunds() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [viewRefund, setViewRefund] = useState(null)

  useEffect(() => {
    adminApi
      .getRefunds()
      .then((data) => setRequests(data || []))
      .catch((err) => setError(err.message || 'Failed to load refund requests'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id, status) => {
    try {
      const updated = await adminApi.updateRefundStatus(id, status)
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)))
      if (viewRefund?._id === id) setViewRefund(updated)
    } catch (err) {
      setError(err.message || 'Failed to update refund status')
    }
  }

  const filtered = requests.filter((req) => {
    const matchesSearch =
      req.requestId.toLowerCase().includes(search.toLowerCase()) ||
      req.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      req.customerName.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All' || req.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Refunds & Cancellations"
        subtitle="Review, approve, or reject customer cancellation and refund requests."
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f3ebe3] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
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
              placeholder="Search request, order, customer..."
              className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs focus:border-[#7c0a16] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-[#7c0a16]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Request ID</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Order</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Type</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Reason</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Amount</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No refund or cancellation requests found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((req) => (
                    <tr key={req._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#6e0914]">
                        {req.requestId}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b]">
                        {req.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#2b1d1b]">
                        {req.customerName}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {req.type}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3.5 text-[#2b1d1b]">
                        {req.reason}
                      </td>
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#2b1d1b] tabular-nums">
                        ₹{Number(req.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewRefund(req)}
                            aria-label={`View ${req.requestId}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {req.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateStatus(req._id, 'Approved')}
                                aria-label={`Approve ${req.requestId}`}
                                className="cursor-pointer rounded-lg bg-[#e3f5e9] p-1.5 text-[#1f7a3e] transition hover:bg-[#c8ebd4]"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => updateStatus(req._id, 'Rejected')}
                                aria-label={`Reject ${req.requestId}`}
                                className="cursor-pointer rounded-lg bg-[#fee2e2] p-1.5 text-[#b91c1c] transition hover:bg-[#fecaca]"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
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

      {/* View Refund Modal */}
      <FormModal
        isOpen={Boolean(viewRefund)}
        title={`Request ${viewRefund?.requestId || ''}`}
        subtitle={`${viewRefund?.type || ''} • Order ${viewRefund?.orderNumber || ''}`}
        onClose={() => setViewRefund(null)}
      >
        {viewRefund && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee4da] bg-white p-4">
              <div>
                <p className="text-[#7c6f68]">Customer</p>
                <p className="font-semibold text-[#2b1d1b]">{viewRefund.customerName}</p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Amount</p>
                <p className="font-bold text-[#6e0914]">
                  ₹{Number(viewRefund.amount).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#7c6f68]">Reason</p>
                <p className="mt-0.5 text-[#2b1d1b]">{viewRefund.reason}</p>
              </div>
            </div>

            {viewRefund.status === 'Pending' && (
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => updateStatus(viewRefund._id, 'Rejected')}
                  className="cursor-pointer rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-xs font-semibold text-[#b91c1c]"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(viewRefund._id, 'Approved')}
                  className="cursor-pointer rounded-lg bg-[#1f7a3e] px-4 py-2 text-xs font-semibold text-white"
                >
                  Approve
                </button>
              </div>
            )}
          </div>
        )}
      </FormModal>
    </div>
  )
}

export default Refunds
