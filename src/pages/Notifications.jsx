import { useEffect, useState } from 'react'
import {
  BellRing,
  ImagePlus,
  Send,
  Smartphone,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import { adminApi } from '../services/adminApiService'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [customers, setCustomers] = useState([])
  const [registeredDevicesCount, setRegisteredDevicesCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [form, setForm] = useState({
    title: '',
    body: '',
    type: 'offer',
    targetType: 'all',
    userId: '',
    imageUrl: '',
    actionTab: 'none',
  })
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const [notifData, usersData] = await Promise.all([
        adminApi.getNotifications(),
        adminApi.getUsers().catch(() => []),
      ])
      setNotifications(notifData?.notifications || [])
      setRegisteredDevicesCount(notifData?.registeredDevicesCount || 0)
      setCustomers(Array.isArray(usersData) ? usersData : usersData?.users || [])
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to load notifications',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBannerFile(file)
    setBannerPreview(URL.createObjectURL(file))
  }

  const clearBanner = () => {
    setBannerFile(null)
    setBannerPreview('')
    setForm((prev) => ({ ...prev, imageUrl: '' }))
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.body.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter both notification title and message.',
      })
      return
    }
    if (form.targetType === 'user' && !form.userId) {
      setFeedback({
        type: 'error',
        text: 'Please select a customer for targeted notification.',
      })
      return
    }

    setSending(true)
    setFeedback({ type: '', text: '' })
    try {
      const payload = new FormData()
      payload.append('title', form.title.trim())
      payload.append('body', form.body.trim())
      payload.append('type', form.type)
      payload.append('targetType', form.targetType)
      if (form.targetType === 'user') {
        payload.append('userId', form.userId)
      }
      if (bannerFile) {
        payload.append('image', bannerFile)
      } else if (form.imageUrl.trim()) {
        payload.append('imageUrl', form.imageUrl.trim())
      }
      if (form.actionTab !== 'none') {
        payload.append('data', JSON.stringify({ screen: form.actionTab }))
      }

      const res = await adminApi.sendNotification(payload)
      const stats = res?.notification?.fcmStats || {}
      setFeedback({
        type: 'success',
        text: `Notification sent! Push delivered to ${stats.successCount ?? 0} of ${stats.totalTokens ?? 0} registered device(s).`,
      })
      setForm((prev) => ({
        ...prev,
        title: '',
        body: '',
        imageUrl: '',
        actionTab: 'none',
      }))
      setBannerFile(null)
      setBannerPreview('')
      await loadData()
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to send notification',
      })
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteNotification(id)
      setNotifications((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to delete notification',
      })
    }
  }

  const activePreviewImage = bannerPreview || form.imageUrl.trim()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Push Notifications"
        subtitle="Send live Firebase push alerts with custom banners to app users."
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-[#720002]/15 bg-[#fff8f3] px-4 py-2 text-sm font-semibold text-[#720002]">
            <Smartphone className="h-4 w-4" />
            <span>{registeredDevicesCount} Active App Device(s)</span>
          </div>
        }
      />

      {feedback.text && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSend}
          className="space-y-4 rounded-2xl border border-[#720002]/10 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <div className="flex items-center gap-2 text-base font-bold text-[#3f0001]">
            <BellRing className="h-5 w-5 text-[#720002]" />
            <h2>Compose Live Notification</h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Audience
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({ ...prev, targetType: 'all' }))
                }
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  form.targetType === 'all'
                    ? 'border-[#720002] bg-[#720002] text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Users className="h-4 w-4" />
                All Customers
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({ ...prev, targetType: 'user' }))
                }
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  form.targetType === 'user'
                    ? 'border-[#720002] bg-[#720002] text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Specific User
              </button>
            </div>
          </div>

          {form.targetType === 'user' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Select Customer
              </label>
              <select
                value={form.userId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, userId: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-[#720002] focus:outline-none"
              >
                <option value="">-- Choose customer --</option>
                {customers.map((c) => (
                  <option key={c._id || c.id} value={c._id || c.id}>
                    {c.name} ({c.phone || c.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Category
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, type: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-[#720002] focus:outline-none"
              >
                <option value="offer">Offer / Deal</option>
                <option value="promo">Promo / Launch</option>
                <option value="order">Order Update</option>
                <option value="system">System Alert</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Tap Action
              </label>
              <select
                value={form.actionTab}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, actionTab: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-[#720002] focus:outline-none"
              >
                <option value="none">Open Notifications</option>
                <option value="offers">Offers & Coupons</option>
                <option value="products">All Products</option>
                <option value="orders">My Orders</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Title
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="e.g. Flat 40% Off Skincare Glow Sale!"
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-[#720002] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Message Body
            </label>
            <textarea
              rows={3}
              maxLength={400}
              value={form.body}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, body: e.target.value }))
              }
              placeholder="Use code GLOW25 at checkout before midnight."
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-[#720002] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Notification Banner Image (Optional)
            </label>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#720002]/30 bg-[#fffaf6] px-3 py-2.5 text-xs font-semibold text-[#720002] transition hover:bg-[#fff2eb]">
                <ImagePlus className="h-4 w-4" />
                <span>
                  {bannerFile ? bannerFile.name : 'Upload Banner (JPG/PNG/WEBP)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => {
                  setBannerFile(null)
                  setBannerPreview('')
                  setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                }}
                placeholder="Or paste HTTPS banner image URL..."
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-[#720002] focus:outline-none"
              />
            </div>

            {activePreviewImage && (
              <div className="relative mt-2 overflow-hidden rounded-xl border border-stone-200">
                <img
                  src={activePreviewImage}
                  alt="Notification banner preview"
                  className="h-32 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearBanner}
                  className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                  title="Remove banner"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={sending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#720002] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#590001] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{sending ? 'Sending Push...' : 'Send Live Notification'}</span>
          </button>
        </form>

        <div className="rounded-2xl border border-[#720002]/10 bg-white p-6 shadow-sm lg:col-span-3">
          <h2 className="mb-4 text-base font-bold text-[#3f0001]">
            Sent Notification History
          </h2>
          {loading ? (
            <div className="py-12 text-center text-sm text-stone-500">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-sm text-stone-500">
              No manual notifications sent yet. Order, Offer & Coupon alerts are
              sent automatically!
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-stone-200/80 bg-[#fffaf6] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#3f0001]">
                      {item.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#720002]/10 px-2.5 py-0.5 text-xs font-semibold uppercase text-[#720002]">
                        {item.type || 'offer'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg p-1 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{item.body}</p>
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="mt-2.5 h-28 w-full rounded-lg border border-stone-200 object-cover"
                    />
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span>
                      Target:{' '}
                      {item.targetType === 'all'
                        ? 'All Customers'
                        : item.user?.name || 'Customer'}
                    </span>
                    <span>
                      FCM Push: {item.fcmStats?.successCount ?? 0}/
                      {item.fcmStats?.totalTokens ?? 0} delivered
                    </span>
                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString('en-IN')
                        : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
