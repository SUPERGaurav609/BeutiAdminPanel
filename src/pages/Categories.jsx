import { useEffect, useState } from 'react'
import { ImagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import ConfirmModal from '../components/common/ConfirmModal'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import { TableSkeleton } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'
import { resolveMediaUrl } from '../services/apiClient'

function Categories() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [nameInput, setNameInput] = useState('')
  const [statusInput, setStatusInput] = useState('Active')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    adminApi
      .getCategories()
      .then((data) => setCategories(data || []))
      .catch((err) => setError(err.message || 'Failed to load categories'))
      .finally(() => setLoading(false))
  }, [])

  const openAddModal = () => {
    setEditingCategory(null)
    setNameInput('')
    setStatusInput('Active')
    setImageFile(null)
    setImagePreview('')
    setFormModalOpen(true)
  }

  const openEditModal = (item) => {
    setEditingCategory(item)
    setNameInput(item.name)
    setStatusInput(item.status)
    setImageFile(null)
    setImagePreview(resolveMediaUrl(item.image || ''))
    setFormModalOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = nameInput.trim()
    if (!trimmed) return
    setSaving(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('name', trimmed)
      formData.append('status', statusInput)
      if (imageFile) {
        formData.append('image', imageFile)
      }

      if (editingCategory) {
        const updated = await adminApi.updateCategory(editingCategory._id, formData)
        setCategories((prev) =>
          prev.map((c) =>
            c._id === editingCategory._id
              ? { ...c, ...updated, productCount: c.productCount }
              : c
          )
        )
      } else {
        const created = await adminApi.createCategory(formData)
        setCategories((prev) => [created, ...prev])
      }
      setFormModalOpen(false)
    } catch (err) {
      setError(err.message || 'Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const updated = await adminApi.updateCategory(item._id, {
        status: nextStatus,
      })
      setCategories((prev) =>
        prev.map((c) => (c._id === item._id ? { ...c, status: updated.status } : c))
      )
    } catch (err) {
      setError(err.message || 'Failed to update status')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await adminApi.deleteCategory(deleteTarget._id)
      setCategories((prev) => prev.filter((item) => item._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || 'Failed to delete category')
    }
  }

  const filtered = categories.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Manage Categories"
        subtitle="Create, organize, and manage top-level skincare categories."
        action={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#eee4da] bg-white p-4 shadow-[0_6px_20px_rgba(70,20,25,0.04)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Active', 'Inactive'].map((st) => (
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
            placeholder="Search categories..."
            className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        {loading ? (
          <TableSkeleton rows={6} cols={5} hasThumb />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Category Name</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Slug</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Products</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item._id} className="transition hover:bg-[#fcf8f5]">
                      <td className="px-4 py-3.5 font-semibold text-[#2b1d1b]">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={resolveMediaUrl(item.image)}
                              alt={item.name}
                              className="h-10 w-10 shrink-0 rounded-lg border border-[#eadfd5] object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#eadfd5] bg-[#faf5f0] text-[10px] font-bold text-[#7c0a16]">
                              {item.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#6f645e]">{item.slug}</td>
                      <td className="px-4 py-3.5 font-medium text-[#2b1d1b] tabular-nums">
                        {item.productCount ?? 0}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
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
                            aria-label={`Edit ${item.name}`}
                            title="Edit category"
                            className="cursor-pointer rounded-lg p-1.5 text-[#7c0a16] transition hover:bg-[#fce7ea]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.name}`}
                            title="Delete category"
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

      {/* Add / Edit Category Modal */}
      <FormModal
        isOpen={formModalOpen}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        subtitle={
          editingCategory
            ? `Update "${editingCategory.name}" details.`
            : 'Create a new top-level category for your store.'
        }
        onClose={() => setFormModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Category Image
            </label>
            <div className="mt-1.5 flex items-center gap-3.5 rounded-xl border border-dashed border-[#d6ae65] bg-[#faf5f0]/70 p-3">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Category preview"
                  className="h-16 w-16 shrink-0 rounded-lg border border-[#eadfd5] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[#eadfd5] bg-white text-[#7c6f68]">
                  <ImagePlus className="h-5 w-5" />
                </div>
              )}
              <div className="flex-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6e0914] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{imagePreview ? 'Change Image' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="mt-1 text-[11px] text-[#7c6f68]">
                  Stored as Base64 in database (JPG, PNG, WEBP).
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4b3c38]">
              Category Name
            </label>
            <input
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Face Serums"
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
                : editingCategory
                  ? 'Update Category'
                  : 'Save Category'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default Categories
