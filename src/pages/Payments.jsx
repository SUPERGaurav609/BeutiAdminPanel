import { useEffect, useState } from 'react'
import { CreditCard, Eye, IndianRupee, Loader2, Search, Wallet } from 'lucide-react'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

function Payments() {
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState({
    settledRevenue: 0,
    pendingAmount: 0,
    successRate: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [viewTxn, setViewTxn] = useState(null)

  useEffect(() => {
    adminApi
      .getPayments()
      .then((data) => {
        if (data?.summary) setSummary(data.summary)
        setTransactions(data?.transactions || [])
      })
      .catch((err) => setError(err.message || 'Failed to load payments'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = transactions.filter((txn) => {
    const matchesSearch =
      txn.txnId.toLowerCase().includes(search.toLowerCase()) ||
      txn.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      txn.customerName.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filter === 'All' || txn.status === filter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Payments & Transactions"
        subtitle="Monitor gateway settlements and complete transaction history."
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#eee4da] bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#6b0914] to-[#44040a] text-white">
            <IndianRupee className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-[#251817]">
              ₹{Number(summary.settledRevenue).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#756962]">Total Settled Revenue</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#eee4da] bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#e0ab56] to-[#be852e] text-white">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-[#251817]">
              ₹{Number(summary.pendingAmount).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#756962]">Pending COD / Payouts</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#eee4da] bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#6b0914] to-[#44040a] text-white">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-[#251817]">{summary.successRate}%</p>
            <p className="text-xs text-[#756962]">Payment Success Rate</p>
          </div>
        </div>
      </div>

      {/* Filter + Table */}
      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f3ebe3] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5">
            {['All', 'Success', 'Pending', 'Failed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === st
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
              placeholder="Search Txn ID or Order..."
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
            <table className="w-full min-w-[740px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Transaction ID
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Order ID</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Payment Method
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Amount</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Date &amp; Time</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    View
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((txn) => (
                    <tr key={txn._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#6e0914]">
                        {txn.txnId}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b]">
                        {txn.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#2b1d1b]">
                        {txn.customerName}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {txn.method}
                      </td>
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#2b1d1b] tabular-nums">
                        ₹{Number(txn.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={txn.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {new Date(txn.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewTxn(txn)}
                          aria-label={`View ${txn.txnId}`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Transaction Receipt Modal */}
      <FormModal
        isOpen={Boolean(viewTxn)}
        title={`Transaction ${viewTxn?.txnId || ''}`}
        subtitle={`Order ${viewTxn?.orderNumber || ''}`}
        onClose={() => setViewTxn(null)}
      >
        {viewTxn && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee4da] bg-white p-4">
              <div>
                <p className="text-[#7c6f68]">Customer</p>
                <p className="font-semibold text-[#2b1d1b]">{viewTxn.customerName}</p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Amount</p>
                <p className="font-bold text-[#6e0914]">
                  ₹{Number(viewTxn.amount).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Method</p>
                <p className="font-semibold text-[#2b1d1b]">{viewTxn.method}</p>
              </div>
              <div>
                <p className="text-[#7c6f68]">Status</p>
                <StatusBadge status={viewTxn.status} />
              </div>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  )
}

export default Payments
