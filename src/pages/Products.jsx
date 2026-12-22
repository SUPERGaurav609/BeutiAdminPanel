import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Edit3,
  Eye,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import ConfirmModal from '../components/common/ConfirmModal'
import FormModal from '../components/common/FormModal'
import PageHeader from '../components/common/PageHeader'
import { TableSkeleton } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'
import { resolveMediaUrl } from '../services/apiClient'

const SKIN_TYPES = [
  'All Skin Types',
  'Oily & Acne-Prone',
  'Dry & Dehydrated',
  'Combination',
  'Sensitive',
]

const INITIAL_FORM = {
  name: '',
  brand: 'Outline Belle',
  categoryId: '',
  mrp: '',
  price: '',
  stock: '',
  netQuantity: '30 ml',
  skinType: 'All Skin Types',
  shelfLife: '24 Months',
  concerns: '',
  keyIngredients: '',
  benefits: '',
  description: '',
  howToUse: '',
  isDermatologicallyTested: true,
  isParabenFree: true,
  isCrueltyFree: true,
  isBestSeller: false,
  shippingType: 'free',
  shippingCharge: '0',
  status: 'Active',
}

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [editingPriceId, setEditingPriceId] = useState(null)
  const [editPriceValue, setEditPriceValue] = useState('')

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  const [viewProduct, setViewProduct] = useState(null)
  const [activeViewImage, setActiveViewImage] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    Promise.all([adminApi.getProducts(), adminApi.getCategories()])
      .then(([prods, cats]) => {
        setProducts(prods || [])
        setCategories(cats || [])
        if (cats?.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: cats[0]._id }))
        }
      })
      .catch((err) => setError(err.message || 'Failed to load products'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const toggleProductStatus = async (product) => {
    const nextStatus = product.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const updated = await adminApi.updateProduct(product._id, {
        status: nextStatus,
      })
      setProducts((prev) => prev.map((p) => (p._id === product._id ? updated : p)))
    } catch (err) {
      setError(err.message || 'Failed to update product status')
    }
  }

  const startPriceEdit = (product) => {
    setEditingPriceId(product._id)
    setEditPriceValue(String(product.price))
  }

  const savePriceEdit = async (id) => {
    const parsed = Number(editPriceValue)
    if (!Number.isNaN(parsed) && parsed > 0) {
      try {
        const updated = await adminApi.updateProduct(id, { price: parsed })
        setProducts((prev) => prev.map((p) => (p._id === id ? updated : p)))
      } catch (err) {
        setError(err.message || 'Failed to update price')
      }
    }
    setEditingPriceId(null)
  }

  const openAddModal = () => {
    setEditingProduct(null)
    setForm({
      ...INITIAL_FORM,
      categoryId: categories[0]?._id || '',
    })
    setExistingImages([])
    setNewImages([])
    setModalError('')
    setFormModalOpen(true)
  }

  const openEditModal = async (product) => {
    setEditingProduct(product)
    setForm({
      name: product.name || '',
      brand: product.brand || 'Outline Belle',
      categoryId: product.category?._id || categories[0]?._id || '',
      mrp: String(product.mrp ?? ''),
      price: String(product.price ?? ''),
      stock: String(product.stock ?? 0),
      netQuantity: product.netQuantity || '30 ml',
      skinType: product.skinType || 'All Skin Types',
      shelfLife: product.shelfLife || '24 Months',
      concerns: (product.concerns || []).join(', '),
      keyIngredients: (product.keyIngredients || []).join(', '),
      benefits: (product.benefits || []).join(', '),
      description: product.description || '',
      howToUse: product.howToUse || '',
      isDermatologicallyTested: product.isDermatologicallyTested ?? true,
      isParabenFree: product.isParabenFree ?? true,
      isCrueltyFree: product.isCrueltyFree ?? true,
      isBestSeller: product.isBestSeller ?? false,
      shippingType: product.shippingType === 'paid' ? 'paid' : 'free',
      shippingCharge: String(product.shippingCharge ?? 0),
      status: product.status || 'Active',
    })
    setExistingImages(product.images || [])
    setNewImages([])
    setModalError('')
    setFormModalOpen(true)

    try {
      const fullProduct = await adminApi.getProductById(product._id)
      if (fullProduct?.images) {
        setExistingImages(fullProduct.images)
      }
    } catch {
      // keep thumbnail fallback
    }
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const maxAllowed = Math.max(0, 8 - existingImages.length - newImages.length)
    const mapped = files.slice(0, maxAllowed).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setNewImages((prev) => [...prev, ...mapped])
    setModalError('')
    e.target.value = ''
  }

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index))
  }

  const removeNewImage = (index) => {
    setNewImages((prev) => {
      const target = prev[index]
      if (target?.preview) URL.revokeObjectURL(target.preview)
      return prev.filter((_, idx) => idx !== index)
    })
  }

  const closeFormModal = () => {
    newImages.forEach((item) => {
      if (item.preview) URL.revokeObjectURL(item.preview)
    })
    setNewImages([])
    setExistingImages([])
    setEditingProduct(null)
    setModalError('')
    setFormModalOpen(false)
  }

  const totalImagesCount = existingImages.length + newImages.length

  const handleSubmitProduct = async (e) => {
    e.preventDefault()
    setModalError('')

    if (!form.name.trim() || !form.categoryId) {
      setModalError('Product name and category are required.')
      return
    }

    if (totalImagesCount < 5) {
      setModalError('Product must have at least 5 images.')
      return
    }

    setSaving(true)
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, String(value))
      })

      if (editingProduct) {
        formData.append('existingImages', JSON.stringify(existingImages))
      }

      newImages.forEach(({ file }) => {
        formData.append('images', file)
      })

      if (editingProduct) {
        const updated = await adminApi.updateProduct(editingProduct._id, formData)
        setProducts((prev) =>
          prev.map((p) => (p._id === editingProduct._id ? updated : p))
        )
      } else {
        const created = await adminApi.createProduct(formData)
        setProducts((prev) => [created, ...prev])
      }

      closeFormModal()
    } catch (err) {
      setModalError(err.message || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await adminApi.deleteProduct(deleteTarget._id)
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || 'Failed to delete product')
    }
  }

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      <PageHeader
        title="Products & Pricing"
        subtitle="Manage skincare products, images, ingredients, pricing, and stock."
        action={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6b0914] to-[#4c040b] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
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
          <span className="ml-2 hidden items-center gap-1 text-xs text-[#7c6f68] md:inline-flex">
            <Tag className="h-3.5 w-3.5 text-[#7c0a16]" />
            Click price edit icon or status badge to update
          </span>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7c6f68]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] py-2 pr-3 pl-9 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        {loading ? (
          <TableSkeleton rows={6} cols={8} hasThumb />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#eadfd5] bg-[#faf5f0] text-[#5e4d47]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Product</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Category</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Skin Type</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">MRP</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Selling Price</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Discount</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Stock</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebe3]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-xs text-[#7c6f68]">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => {
                    const discount = Math.max(
                      0,
                      Math.round(((product.mrp - product.price) / product.mrp) * 100)
                    )
                    const thumbUrl = resolveMediaUrl(product.images?.[0])
                    return (
                      <tr key={product._id} className="transition hover:bg-[#fcf8f5]">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt={product.name}
                                className="h-11 w-11 shrink-0 rounded-lg border border-[#eadfd5] object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f6efe8] text-[#7c0a16]">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                            <div className="max-w-[230px] min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p
                                  title={product.name}
                                  className="truncate font-semibold text-[#2b1d1b]"
                                >
                                  {product.name}
                                </p>
                                {product.isBestSeller && (
                                  <span className="shrink-0 rounded-full border border-[#d6ae65] bg-[#fdf6ec] px-2 py-0.5 text-[10px] font-bold text-[#6e0914]">
                                    Best Seller
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] whitespace-nowrap text-[#7c6f68]">
                                {product.sku} &bull; {product.netQuantity || '30 ml'} &bull;{' '}
                                {product.images?.length || 0} imgs
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-[#5e4d47]">
                          {product.category?.name || 'Uncategorized'}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-[#5e4d47]">
                          {product.skinType || 'All Skin Types'}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-[#8a7d75] line-through tabular-nums">
                          ₹{product.mrp.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {editingPriceId === product._id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={editPriceValue}
                                onChange={(e) => setEditPriceValue(e.target.value)}
                                className="w-20 rounded border border-[#7c0a16] px-2 py-1 text-xs font-semibold focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => savePriceEdit(product._id)}
                                className="cursor-pointer rounded bg-[#6e0914] px-2 py-1 text-[11px] font-semibold text-white"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 font-bold text-[#2b1d1b] tabular-nums">
                              <span>₹{product.price.toLocaleString('en-IN')}</span>
                              <button
                                type="button"
                                onClick={() => startPriceEdit(product)}
                                aria-label={`Edit price for ${product.name}`}
                                className="cursor-pointer rounded p-1 text-[#7c6f68] hover:bg-[#f3ece5] hover:text-[#7c0a16]"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-[#15803d] tabular-nums">
                          {discount}% OFF
                        </td>
                        <td className="px-4 py-3.5 font-medium whitespace-nowrap text-[#2b1d1b] tabular-nums">
                          <div>{product.stock}</div>
                          <span
                            className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              product.shippingType === 'paid' && Number(product.shippingCharge) > 0
                                ? 'bg-[#fef3c7] text-[#92400e]'
                                : 'bg-[#e3f5e9] text-[#1f7a3e]'
                            }`}
                          >
                            {product.shippingType === 'paid' && Number(product.shippingCharge) > 0
                              ? `Shipping ₹${Number(product.shippingCharge).toLocaleString('en-IN')}`
                              : 'Free Shipping'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleProductStatus(product)}
                            className="cursor-pointer"
                            title="Click to toggle status"
                          >
                            <StatusBadge status={product.status} />
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                setViewProduct(product)
                                setActiveViewImage(0)
                                try {
                                  const fullProduct = await adminApi.getProductById(product._id)
                                  if (fullProduct) setViewProduct(fullProduct)
                                } catch {
                                  // keep thumbnail fallback
                                }
                              }}
                              aria-label={`View ${product.name}`}
                              title="View product details"
                              className="cursor-pointer rounded-lg p-1.5 text-[#5e4d47] transition hover:bg-[#f3ece5] hover:text-[#2b1d1b]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                              className="cursor-pointer rounded-lg p-1.5 text-[#7c0a16] transition hover:bg-[#fce7ea]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                              className="cursor-pointer rounded-lg p-1.5 text-[#9f1239] transition hover:bg-[#fee2e2]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Product Modal */}
      <FormModal
        isOpen={Boolean(viewProduct)}
        title={viewProduct?.name || 'Product Details'}
        subtitle={
          viewProduct
            ? `${viewProduct.sku} • ${viewProduct.brand || 'Outline Belle'} • ${viewProduct.category?.name || 'Uncategorized'}`
            : ''
        }
        maxWidth="max-w-3xl"
        onClose={() => setViewProduct(null)}
      >
        {viewProduct && (
          <div className="space-y-5 text-xs sm:text-sm">
            {/* Image Gallery */}
            {viewProduct.images?.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="aspect-square overflow-hidden rounded-xl border border-[#eadfd5] bg-white sm:col-span-5 sm:aspect-auto sm:h-full">
                  <img
                    src={resolveMediaUrl(
                      viewProduct.images[activeViewImage] || viewProduct.images[0]
                    )}
                    alt={viewProduct.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between gap-3 sm:col-span-7">
                  <div className="grid grid-cols-4 gap-2">
                    {viewProduct.images.map((img, idx) => (
                      <button
                        key={`${idx}-${img.slice(0, 24)}`}
                        type="button"
                        onClick={() => setActiveViewImage(idx)}
                        className={`aspect-square cursor-pointer overflow-hidden rounded-lg border-2 bg-white transition ${
                          activeViewImage === idx
                            ? 'border-[#7c0a16]'
                            : 'border-[#eadfd5] hover:border-[#d6ae65]'
                        }`}
                      >
                        <img
                          src={resolveMediaUrl(img)}
                          alt={`${viewProduct.name} ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#eee4da] bg-white p-3.5 text-xs">
                    <div>
                      <p className="text-[#7c6f68]">Selling Price</p>
                      <p className="text-base font-bold text-[#6e0914]">
                        ₹{viewProduct.price.toLocaleString('en-IN')}{' '}
                        <span className="text-xs font-normal text-[#8a7d75] line-through">
                          ₹{viewProduct.mrp.toLocaleString('en-IN')}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[#7c6f68]">Stock &amp; Quantity</p>
                      <p className="font-semibold text-[#2b1d1b]">
                        {viewProduct.stock} units &bull; {viewProduct.netQuantity}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#7c6f68]">Skin Type</p>
                      <p className="font-semibold text-[#2b1d1b]">{viewProduct.skinType}</p>
                    </div>
                    <div>
                      <p className="text-[#7c6f68]">Shelf Life</p>
                      <p className="font-semibold text-[#2b1d1b]">{viewProduct.shelfLife}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chips */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#eee4da] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#7c6f68]">Key Ingredients</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(viewProduct.keyIngredients?.length
                    ? viewProduct.keyIngredients
                    : ['—']
                  ).map((item) => (
                    <span
                      key={item}
                      className="rounded-md bg-[#faf5f0] px-2 py-0.5 text-[11px] font-medium text-[#3f090e]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#eee4da] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#7c6f68]">Skin Concerns</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(viewProduct.concerns?.length ? viewProduct.concerns : ['—']).map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-md bg-[#faf5f0] px-2 py-0.5 text-[11px] font-medium text-[#3f090e]"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#eee4da] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#7c6f68]">Key Benefits</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(viewProduct.benefits?.length ? viewProduct.benefits : ['—']).map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-md bg-[#faf5f0] px-2 py-0.5 text-[11px] font-medium text-[#3f090e]"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Description & How to Use */}
            {(viewProduct.description || viewProduct.howToUse) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {viewProduct.description && (
                  <div className="rounded-xl border border-[#eee4da] bg-white p-3.5 text-xs">
                    <p className="font-semibold text-[#3f090e]">Description</p>
                    <p className="mt-1 leading-relaxed text-[#5e4d47]">
                      {viewProduct.description}
                    </p>
                  </div>
                )}
                {viewProduct.howToUse && (
                  <div className="rounded-xl border border-[#eee4da] bg-white p-3.5 text-xs">
                    <p className="font-semibold text-[#3f090e]">How to Use</p>
                    <p className="mt-1 leading-relaxed text-[#5e4d47]">
                      {viewProduct.howToUse}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Safety Certifications & Best Seller */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#1f7a3e]">
              {viewProduct.isBestSeller && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#d6ae65] bg-[#fdf6ec] px-3 py-1 font-semibold text-[#6e0914]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Best Seller
                </span>
              )}
              {viewProduct.isDermatologicallyTested && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5e9] px-3 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Dermatologically Tested
                </span>
              )}
              {viewProduct.isParabenFree && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5e9] px-3 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Paraben Free
                </span>
              )}
              {viewProduct.isCrueltyFree && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5e9] px-3 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Cruelty Free
                </span>
              )}
            </div>
          </div>
        )}
      </FormModal>

      {/* Add / Edit Skincare Product Modal */}
      <FormModal
        isOpen={formModalOpen}
        title={editingProduct ? 'Edit Skincare Product' : 'Add New Skincare Product'}
        subtitle={
          editingProduct
            ? `Editing ${editingProduct.sku} • Update details or manage images.`
            : 'Upload at least 5 images and complete skincare specifications.'
        }
        maxWidth="max-w-3xl"
        onClose={closeFormModal}
      >
        <form onSubmit={handleSubmitProduct} className="space-y-4">
          {modalError && (
            <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2 text-xs font-medium text-[#b91c1c]">
              {modalError}
            </div>
          )}

          {/* Multi-Image Upload (Min 5) */}
          <div className="rounded-xl border border-dashed border-[#d6ae65] bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#3f090e]">
                  Product Images{' '}
                  <span
                    className={`ml-1.5 rounded-full px-2 py-0.5 text-[10px] ${
                      totalImagesCount >= 5
                        ? 'bg-[#e3f5e9] text-[#1f7a3e]'
                        : 'bg-[#fef3c7] text-[#b45309]'
                    }`}
                  >
                    {totalImagesCount} / 5 minimum
                  </span>
                </p>
                <p className="text-[11px] text-[#7c6f68]">
                  Upload 5 to 8 high-quality JPG, PNG, or WEBP images (max 5MB each).
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6e0914] px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110">
                <ImagePlus className="h-4 w-4" />
                <span>Select Images</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
            </div>

            {totalImagesCount > 0 && (
              <div className="mt-3 grid grid-cols-5 gap-2.5 sm:grid-cols-8">
                {existingImages.map((imgPath, idx) => (
                  <div
                    key={`${idx}-${imgPath.slice(0, 24)}`}
                    className="relative aspect-square overflow-hidden rounded-lg border border-[#e3dbd1] bg-[#f9f6f2]"
                  >
                    <img
                      src={resolveMediaUrl(imgPath)}
                      alt={`Existing ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      aria-label="Remove existing image"
                      className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#9f1239]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {newImages.map((item, idx) => (
                  <div
                    key={item.preview}
                    className="relative aspect-square overflow-hidden rounded-lg border border-[#d6ae65] bg-[#f9f6f2]"
                  >
                    <img
                      src={item.preview}
                      alt={`New ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(idx)}
                      aria-label="Remove new image"
                      className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#9f1239]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Vitamin C 10% Glow Serum"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Brand
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Outline Belle"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Category *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Net Quantity / Volume *
              </label>
              <input
                type="text"
                required
                value={form.netQuantity}
                onChange={(e) => setForm({ ...form, netQuantity: e.target.value })}
                placeholder="e.g. 30 ml / 100 g"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3.5 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Skin Type
              </label>
              <select
                value={form.skinType}
                onChange={(e) => setForm({ ...form, skinType: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              >
                {SKIN_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                MRP (₹) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                placeholder="799"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="599"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Stock Qty *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="50"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Shelf Life
              </label>
              <input
                type="text"
                value={form.shelfLife}
                onChange={(e) => setForm({ ...form, shelfLife: e.target.value })}
                placeholder="24 Months"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
          </div>

          {/* Shipping Configuration */}
          <div className="rounded-xl border border-[#eee4da] bg-[#fbf8f4] p-3.5">
            <p className="text-xs font-semibold text-[#3f090e]">
              Shipping Settings
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#4b3c38]">
                  Shipping Type
                </label>
                <select
                  value={form.shippingType}
                  onChange={(e) => {
                    const nextType = e.target.value
                    setForm((prev) => ({
                      ...prev,
                      shippingType: nextType,
                      shippingCharge: nextType === 'free' ? '0' : prev.shippingCharge || '49',
                    }))
                  }}
                  className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
                >
                  <option value="free">Free Shipping (₹0)</option>
                  <option value="paid">Paid Shipping Charge</option>
                </select>
              </div>
              {form.shippingType === 'paid' && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#4b3c38]">
                    Shipping Charge (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.shippingCharge}
                    onChange={(e) =>
                      setForm({ ...form, shippingCharge: e.target.value })
                    }
                    placeholder="79"
                    className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-sm text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Skincare Attributes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Key Ingredients
              </label>
              <input
                type="text"
                value={form.keyIngredients}
                onChange={(e) =>
                  setForm({ ...form, keyIngredients: e.target.value })
                }
                placeholder="Vitamin C, Niacinamide"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Skin Concerns
              </label>
              <input
                type="text"
                value={form.concerns}
                onChange={(e) => setForm({ ...form, concerns: e.target.value })}
                placeholder="Dark Spots, Dullness"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Key Benefits
              </label>
              <input
                type="text"
                value={form.benefits}
                onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                placeholder="Brightening, Hydrating"
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
          </div>

          {/* Description & How to Use */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                Product Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe formulation, texture, and results..."
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4b3c38]">
                How to Use
              </label>
              <textarea
                rows={3}
                value={form.howToUse}
                onChange={(e) => setForm({ ...form, howToUse: e.target.value })}
                placeholder="Apply 2-3 drops on cleansed face morning & night..."
                className="mt-1 w-full rounded-lg border border-[#e3dbd1] bg-white px-3 py-2 text-xs text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
              />
            </div>
          </div>

          {/* Safety Badges & Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee4da] bg-white px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#3a3330]">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isDermatologicallyTested}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isDermatologicallyTested: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#7c0a16]"
                />
                <span>Dermatologically Tested</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isParabenFree}
                  onChange={(e) =>
                    setForm({ ...form, isParabenFree: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#7c0a16]"
                />
                <span>Paraben Free</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isCrueltyFree}
                  onChange={(e) =>
                    setForm({ ...form, isCrueltyFree: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#7c0a16]"
                />
                <span>Cruelty Free</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d6ae65]/60 bg-[#fdf6ec] px-2.5 py-0.5 font-semibold text-[#6e0914]">
                <input
                  type="checkbox"
                  checked={form.isBestSeller}
                  onChange={(e) =>
                    setForm({ ...form, isBestSeller: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#7c0a16]"
                />
                <span>Best Seller</span>
              </label>
            </div>

            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-lg border border-[#e3dbd1] bg-[#f9f6f2] px-3 py-1.5 text-xs font-semibold text-[#2b1d1b] focus:border-[#7c0a16] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeFormModal}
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
                : editingProduct
                  ? 'Update Product'
                  : 'Save Product'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.sku})?`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default Products
