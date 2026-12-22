import { useEffect, useState } from 'react'
import { CreditCard, Eye, MapPin, Package, Pencil, Phone, Search, Truck } from 'lucide-react'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import { TableSkeleton } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'
import { resolveMediaUrl } from '../services/apiClient'

const ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [viewOrder, setViewOrder] = useState(null)
  const [editOrder, setEditOrder] = useState(null)
  const [trackingForm, setTrackingForm] = useState({
    trackingId: '',
    courier: '',
    status: 'Pending',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi
      .getOrders()
      .then((data) => setOrders(data || []))
      .catch((err) => setError(err.message || 'Failed to load orders'))
      .finally(() => setLoading(false))
  }, [])

  const updateOrderStatus = async (id, nextStatus) => {
    try {
      const updated = await adminApi.updateOrderStatus(id, { status: nextStatus })
      setOrders((prev) => prev.map((o) => (o._id === id ? updated : o)))
      setViewOrder((curr) => (curr?._id === id ? updated : curr))
    } catch (err) {
      setError(err.message || 'Failed to update order status')
    }
  }

  const openEditTracking = (order) => {
    setEditOrder(order)
    setTrackingForm({
      trackingId: order.trackingId || '',
      courier: order.courier || '',
      status: order.status || 'Pending',
    })
  }

  const handleSaveTracking = async (e) => {
    e.preventDefault()
    if (!editOrder) return
    setSaving(true)
    try {
      const updated = await adminApi.updateOrderStatus(editOrder._id, trackingForm)
      setOrders((prev) => prev.map((o) => (o._id === editOrder._id ? updated : o)))
      setEditOrder(null)
    } catch (err) {
      setError(err.message || 'Failed to update tracking details')
    } finally {
      setSaving(false)
    }
  }

  const filtered = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (order.trackingId || '').toLowerCase().includes(search.toLowerCase())
    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Orders & Tracking"
        subtitle="View customer orders, tracking IDs, and update live delivery status."
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#eee4da] bg-white p-4 shadow-[0_6px_20px_rgba(70,20,25,0.04)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Pending', 'Processing', 'Shipped', 'Delivered'].map((st) => (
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
            placeholder="Order ID, customer, tracking..."
            className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs focus:border-[#7c0a16] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Order ID</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Tracking &amp; Courier
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Amount</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Quick Status
                  </th>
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
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => (
                    <tr key={order._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#6e0914]">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b]">
                        {order.customerName} ({order.itemsCount})
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-[#4b3c38]">
                          <Truck className="h-3.5 w-3.5 text-[#7c0a16]" />
                          <span className="font-medium">
                            {order.trackingId || 'Not Assigned'}
                          </span>
                          <span className="text-[11px] text-[#8a7d75]">
                            &bull; {order.courier}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#2b1d1b] tabular-nums">
                        ₹{Number(order.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          aria-label={`Update status for ${order.orderNumber}`}
                          className="cursor-pointer rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-2.5 py-1.5 text-xs font-medium text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: '2-digit',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewOrder(order)}
                            aria-label={`View ${order.orderNumber}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditTracking(order)}
                            aria-label={`Edit tracking for ${order.orderNumber}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#7c0a16] transition hover:bg-[#fce7ea]"
                          >
                            <Pencil className="h-4 w-4" />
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

      {/* View Order Modal */}
      <FormModal
        isOpen={Boolean(viewOrder)}
        title={`Order ${viewOrder?.orderNumber || ''}`}
        subtitle={`Placed on ${
          viewOrder
            ? new Date(viewOrder.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: '2-digit',
                year: 'numeric',
              })
            : ''
        }`}
        maxWidth="max-w-2xl"
        onClose={() => setViewOrder(null)}
      >
        {viewOrder && (
          <div className="space-y-4 text-xs sm:text-sm">
            {/* Summary Grid */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee4da] bg-white p-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-[#7c6f68]">Customer</p>
                <p className="font-semibold text-[#2b1d1b]">{viewOrder.customerName}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#7c6f68]">Order Total</p>
                <p className="font-bold text-[#6e0914]">
                  ₹{Number(viewOrder.amount).toLocaleString('en-IN')} ({viewOrder.itemsCount} items)
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7c6f68]">Payment &amp; Shipping</p>
                <p className="flex items-center gap-1 font-semibold text-[#2b1d1b]">
                  <CreditCard className="h-3.5 w-3.5 text-[#7c0a16]" />
                  <span>{viewOrder.paymentMethod || 'Online'}</span>
                  <span className="text-[11px] font-normal text-[#7c6f68]">
                    ({Number(viewOrder.shippingFee) === 0 ? 'Free Ship' : `₹${viewOrder.shippingFee} Ship`})
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7c6f68]">Tracking ID</p>
                <p className="font-semibold text-[#2b1d1b]">
                  {viewOrder.trackingId || 'Not Assigned'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7c6f68]">Courier Partner</p>
                <p className="font-semibold text-[#2b1d1b]">{viewOrder.courier || 'Pending Assign'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#7c6f68]">Quick Status</p>
                <select
                  value={viewOrder.status}
                  onChange={(e) => updateOrderStatus(viewOrder._id, e.target.value)}
                  className="mt-0.5 w-full cursor-pointer rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-2 py-1 text-xs font-semibold text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="rounded-xl border border-[#eee4da] bg-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6e0914]">
                <MapPin className="h-3.5 w-3.5" />
                <span>Shipping Address</span>
              </div>
              {viewOrder.address?.line || viewOrder.address?.city ? (
                <div className="mt-2 space-y-0.5 text-xs text-[#3b2826]">
                  <p className="font-semibold text-[#2b1d1b]">
                    {viewOrder.address.name || viewOrder.customerName}
                  </p>
                  <p>{viewOrder.address.line}</p>
                  <p>{viewOrder.address.city}</p>
                  {viewOrder.address.phone && (
                    <p className="mt-1 flex items-center gap-1 font-medium text-[#6e0914]">
                      <Phone className="h-3 w-3" />
                      <span>{viewOrder.address.phone}</span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-[#7c6f68]">
                  No shipping address recorded for this order.
                </p>
              )}
            </div>

            {/* Ordered Products */}
            <div className="rounded-xl border border-[#eee4da] bg-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6e0914]">
                <Package className="h-3.5 w-3.5" />
                <span>Ordered Items ({viewOrder.items?.length || 0})</span>
              </div>
              {Array.isArray(viewOrder.items) && viewOrder.items.length > 0 ? (
                <div className="mt-2.5 divide-y divide-[#f3ece5]">
                  {viewOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId || item.name}-${idx}`}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={resolveMediaUrl(item.image || '/images/products/cat1.png')}
                          alt={item.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-[#eee4da] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#2b1d1b] sm:text-sm">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#7c6f68]">
                            {item.size ? `${item.size} • ` : ''}Qty: {item.qty} × ₹
                            {Number(item.price).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                      <p className="shrink-0 text-xs font-bold text-[#6e0914] sm:text-sm">
                        ₹{(Number(item.price) * Number(item.qty)).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-[#7c6f68]">
                  Itemized product details are not available for this order.
                </p>
              )}
            </div>

            {/* Current Status Footer */}
            <div className="flex items-center justify-between rounded-xl border border-[#eee4da] bg-white px-4 py-3">
              <span className="font-medium text-[#5e4d47]">Current Delivery Status</span>
              <StatusBadge status={viewOrder.status} />
            </div>
          </div>
        )}
      </FormModal>

      {/* Edit Tracking Modal */}
      <FormModal
        isOpen={Boolean(editOrder)}
        title={`Update Tracking • ${editOrder?.orderNumber || ''}`}
        subtitle="Update courier partner, tracking ID, and delivery status."
        onClose={() => setEditOrder(null)}
      >
        <form onSubmit={handleSaveTracking} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Tracking ID
            </label>
            <input
              type="text"
              value={trackingForm.trackingId}
              onChange={(e) =>
                setTrackingForm({ ...trackingForm, trackingId: e.target.value })
              }
              placeholder="e.g. TRK-884210"
              className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Courier Partner
            </label>
            <input
              type="text"
              value={trackingForm.courier}
              onChange={(e) =>
                setTrackingForm({ ...trackingForm, courier: e.target.value })
              }
              placeholder="e.g. BlueDart / Delhivery"
              className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Order Status
            </label>
            <select
              value={trackingForm.status}
              onChange={(e) =>
                setTrackingForm({ ...trackingForm, status: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditOrder(null)}
              className="cursor-pointer rounded-lg border border-[#dfd3c7] bg-white px-4 py-2 text-xs font-semibold text-[#4b3c38] hover:bg-[#f5ede6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-70"
            >
              {saving ? 'Updating...' : 'Update Tracking'}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  )
}

export default Orders
