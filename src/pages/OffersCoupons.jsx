import { useEffect, useState } from 'react'
import { Loader2, Pencil, Percent, Plus, Search, TicketPercent, Trash2 } from 'lucide-react'
import ConfirmModal from '../components/common/ConfirmModal'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

function OffersCoupons() {
  const [tab, setTab] = useState('offers')
  const [offers, setOffers] = useState([])
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [label, setLabel] = useState('')
  const [discount, setDiscount] = useState('')
  const [metaValue, setMetaValue] = useState('')
  const [statusInput, setStatusInput] = useState('Active')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    Promise.all([adminApi.getOffers(), adminApi.getCoupons()])
      .then(([offerList, couponList]) => {
        setOffers(offerList || [])
        setCoupons(couponList || [])
      })
      .catch((err) => setError(err.message || 'Failed to load offers & coupons'))
      .finally(() => setLoading(false))
  }, [])

  const openAddModal = () => {
    setEditingItem(null)
    setLabel('')
    setDiscount('')
    setMetaValue('')
    setStatusInput('Active')
    setFormModalOpen(true)
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setLabel(tab === 'offers' ? item.title : item.code)
    setDiscount(item.discount)
    setMetaValue(tab === 'offers' ? item.validTill : String(item.usageLimit))
    setStatusInput(item.status)
    setFormModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!label.trim() || !discount.trim()) return
    setSaving(true)
    setError('')
    try {
      if (tab === 'offers') {
        const payload = {
          title: label.trim(),
          discount: discount.trim(),
          validTill: metaValue.trim() || 'Jan 31, 2026',
          status: statusInput,
        }
        if (editingItem) {
          const updated = await adminApi.updateOffer(editingItem._id, payload)
          setOffers((prev) =>
            prev.map((x) => (x._id === editingItem._id ? updated : x))
          )
        } else {
          const created = await adminApi.createOffer(payload)
          setOffers((prev) => [created, ...prev])
        }
      } else {
        const payload = {
          code: label.trim().toUpperCase(),
          discount: discount.trim(),
          usageLimit: Number(metaValue) || 250,
          status: statusInput,
        }
        if (editingItem) {
          const updated = await adminApi.updateCoupon(editingItem._id, payload)
          setCoupons((prev) =>
            prev.map((x) => (x._id === editingItem._id ? updated : x))
          )
        } else {
          const created = await adminApi.createCoupon(payload)
          setCoupons((prev) => [created, ...prev])
        }
      }
      setFormModalOpen(false)
    } catch (err) {
      setError(err.message || 'Failed to save item')
    } finally {
      setSaving(false)
    }
  }

  const toggleItemStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
    try {
      if (tab === 'offers') {
        const updated = await adminApi.updateOffer(item._id, { status: nextStatus })
        setOffers((prev) => prev.map((x) => (x._id === item._id ? updated : x)))
      } else {
        const updated = await adminApi.updateCoupon(item._id, { status: nextStatus })
        setCoupons((prev) => prev.map((x) => (x._id === item._id ? updated : x)))
      }
    } catch (err) {
      setError(err.message || 'Failed to update status')
    }
  }

  const filteredItems = (tab === 'offers' ? offers : coupons).filter((item) => {
    const text = tab === 'offers' ? item.title : item.code
    return (
      text.toLowerCase().includes(search.toLowerCase()) ||
      item.discount.toLowerCase().includes(search.toLowerCase())
    )
  })

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      if (tab === 'offers') {
        await adminApi.deleteOffer(deleteTarget._id)
        setOffers((prev) => prev.filter((x) => x._id !== deleteTarget._id))
      } else {
        await adminApi.deleteCoupon(deleteTarget._id)
        setCoupons((prev) => prev.filter((x) => x._id !== deleteTarget._id))
      }
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || 'Failed to delete item')
    }
  }

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Offers & Coupons"
        subtitle="Manage promotional store offers and discount coupon codes."
        action={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Add {tab === 'offers' ? 'Offer' : 'Coupon'}</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#eee4da] bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-1.5 rounded-xl bg-[#f6efe8] p-1">
          <button
            type="button"
            onClick={() => setTab('offers')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'offers'
                ? 'bg-[#6e0914] text-white shadow-xs'
                : 'text-[#6c6059] hover:text-[#2b1d1b]'
            }`}
          >
            <Percent className="h-3.5 w-3.5" />
            <span>Store Offers ({offers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('coupons')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'coupons'
                ? 'bg-[#6e0914] text-white shadow-xs'
                : 'text-[#6c6059] hover:text-[#2b1d1b]'
            }`}
          >
            <TicketPercent className="h-3.5 w-3.5" />
            <span>Promo Coupons ({coupons.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7c6f68]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === 'offers' ? 'Search offers...' : 'Search coupons...'}
            className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-[#7c0a16]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    {tab === 'offers' ? 'Offer Title' : 'Coupon Code'}
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Discount</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    {tab === 'offers' ? 'Valid Till' : 'Usage'}
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No {tab === 'offers' ? 'offers' : 'coupons'} found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold text-[#2b1d1b]">
                        {tab === 'offers' ? item.title : item.code}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#7c0a16]">
                        {item.discount}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#6f645e]">
                        {tab === 'offers'
                          ? item.validTill
                          : `${item.usedCount} / ${item.usageLimit}`}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleItemStatus(item)}
                          className="cursor-pointer"
                          title="Click to toggle status"
                        >
                          <StatusBadge status={item.status} />
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${tab === 'offers' ? item.title : item.code}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#7c0a16] transition hover:bg-[#fce7ea]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${tab === 'offers' ? item.title : item.code}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#9f1239] transition hover:bg-[#fee2e2]"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Add / Edit Offer / Coupon Modal */}
      <FormModal
        isOpen={formModalOpen}
        title={
          editingItem
            ? `Edit ${tab === 'offers' ? 'Offer' : 'Coupon'}`
            : `Add ${tab === 'offers' ? 'Store Offer' : 'Promo Coupon'}`
        }
        subtitle={
          tab === 'offers'
            ? 'Configure promotional skincare offer details.'
            : 'Configure discount coupon code for checkout.'
        }
        onClose={() => setFormModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              {tab === 'offers' ? 'Offer Title' : 'Coupon Code'}
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={
                tab === 'offers' ? 'e.g. Summer Skincare Glow Sale' : 'e.g. GLOW25'
              }
              className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Discount
            </label>
            <input
              type="text"
              required
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="e.g. 20% OFF or Flat ₹500 OFF"
              className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                {tab === 'offers' ? 'Valid Till' : 'Usage Limit'}
              </label>
              <input
                type={tab === 'offers' ? 'text' : 'number'}
                value={metaValue}
                onChange={(e) => setMetaValue(e.target.value)}
                placeholder={tab === 'offers' ? 'e.g. Jan 31, 2026' : 'e.g. 250'}
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Status
              </label>
              <select
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2.5 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="cursor-pointer rounded-lg border border-[#dfd3c7] bg-white px-4 py-2 text-xs font-semibold text-[#4b3c38] hover:bg-[#f5ede6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-70"
            >
              {saving
                ? 'Saving...'
                : editingItem
                  ? `Update ${tab === 'offers' ? 'Offer' : 'Coupon'}`
                  : `Save ${tab === 'offers' ? 'Offer' : 'Coupon'}`}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={tab === 'offers' ? 'Delete Offer' : 'Delete Coupon'}
        message={`Are you sure you want to delete "${
          tab === 'offers' ? deleteTarget?.title : deleteTarget?.code
        }"?`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default OffersCoupons
