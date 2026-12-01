// pages/admin/products/index.js
import { useEffect, useState } from 'react'
import Image from 'next/image'
import AdminLayout from '../../../components/AdminLayout'
import { db } from '../../../lib/firebase'
import { uploadToCloudinary } from '../../../lib/cloudinary'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import toast from 'react-hot-toast'
import { FiEdit2, FiTrash2, FiPlus, FiX } from 'react-icons/fi'

const CATEGORIES = ['Sarees', 'Chudidhar', 'Kurtis', 'Dupattas', 'Blouses']
const EMPTY_FORM = { name: '', price: '', mrp: '', description: '', category: 'Sarees', stock: '', mainColorName: '', showSizeChart: true }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState('')
  const [variants, setVariants] = useState([])

  async function fetchProducts() {
    try {
      const snap = await getDocs(collection(db, 'products'))
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      if (err.code === 'permission-denied') {
        toast.error('Permission denied — update Firestore rules in Firebase Console')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  function openAdd() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setImageFile(null)
    setImagePreview(null)
    setSaveStatus('')
    setVariants([])
    setShowModal(true)
  }

  function openEdit(product) {
    setForm({
      name: product.name || '',
      price: product.price || '',
      mrp: product.mrp || '',
      description: product.description || '',
      category: product.category || 'Sarees',
      stock: product.stock || '',
      mainColorName: product.mainColorName || '',
      showSizeChart: product.showSizeChart !== false,
    })
    setEditingId(product.id)
    setImageFile(null)
    setImagePreview(product.imageUrl || null)
    setSaveStatus('')
    setVariants((product.variants || []).map(v => ({
      colorName: v.colorName,
      imageUrl: v.imageUrl,
      preview: v.imageUrl,
      file: null
    })))
    setShowModal(true)
  }

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      toast.error('Image must be smaller than 20MB')
      return
    }
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = ev => setImagePreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.price || !form.stock) {
      toast.error('Name, price, and stock are required')
      return
    }
    setSaving(true)
    setSaveStatus('Saving product...')
    try {
      let imageUrl = editingId
        ? products.find(p => p.id === editingId)?.imageUrl || ''
        : ''

      if (imageFile) {
        setSaveStatus('Uploading main image to Cloudinary...')
        try {
          imageUrl = await uploadToCloudinary(imageFile)
          setSaveStatus('Image uploaded! Saving product...')
        } catch (uploadErr) {
          toast.error('Image upload failed: ' + uploadErr.message)
          setSaving(false)
          setSaveStatus('')
          return
        }
      }

      setSaveStatus('Uploading variant images...')
      const uploadedVariants = await Promise.all(
        variants.map(async v => {
          if (v.file) {
            const url = await uploadToCloudinary(v.file)
            return { colorName: v.colorName, imageUrl: url }
          }
          return { colorName: v.colorName, imageUrl: v.imageUrl || '' }
        })
      )

      const data = {
        name: form.name.trim(),
        price: Number(form.price),
        mrp: Number(form.mrp) || 0,
        description: form.description.trim(),
        category: form.category,
        stock: Number(form.stock),
        imageUrl,
        mainColorName: form.mainColorName.trim(),
        showSizeChart: form.showSizeChart,
        variants: uploadedVariants,
        updatedAt: serverTimestamp(),
      }

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), data)
        toast.success('Product updated!')
      } else {
        await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() })
        toast.success('Product added!')
      }

      setShowModal(false)
      setImageFile(null)
      setImagePreview(null)
      setSaveStatus('')
      setVariants([])
      fetchProducts()
    } catch (err) {
      if (err.code === 'permission-denied') {
        toast.error('Permission denied! Update Firestore rules.')
      } else {
        toast.error('Error: ' + (err.message || 'Something went wrong'))
      }
    } finally {
      setSaving(false)
      setSaveStatus('')
    }
  }

  async function handleDelete(id, name) {
    if (!confirm('Delete "' + name + '"? This cannot be undone.')) return
    try {
      await deleteDoc(doc(db, 'products', id))
      toast.success('Product deleted')
      fetchProducts()
    } catch (err) {
      toast.error(err.code === 'permission-denied' ? 'Permission denied' : 'Failed to delete')
    }
  }

  return (
    <AdminLayout title="Product Management">
      <div className="flex justify-between items-center mb-6">
        <p className="text-blue-400 text-sm">{products.length} products in store</p>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition"
        >
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-blue-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-blue-100">
          <div className="text-5xl mb-4">📦</div>
          <p className="text-blue-400 text-lg mb-4">No products yet. Add your first product!</p>
          <button onClick={openAdd} className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-blue-700 transition">
            Add Product
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-blue-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-50 border-b border-blue-100">
              <tr>
                <th className="text-left px-5 py-3 text-blue-700 font-semibold">Product</th>
                <th className="text-left px-4 py-3 text-blue-700 font-semibold">Category</th>
                <th className="text-left px-4 py-3 text-blue-700 font-semibold">Price</th>
                <th className="text-left px-4 py-3 text-blue-700 font-semibold">Stock</th>
                <th className="text-left px-4 py-3 text-blue-700 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-blue-50 transition">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg bg-blue-50 flex-shrink-0 overflow-hidden border border-blue-100">
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt={p.name} fill className="object-cover" sizes="40px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">👗</div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">{p.name}</p>
                        {p.variants?.length > 0 && (
                          <p className="text-xs text-blue-400">{p.variants.length} colour variant{p.variants.length > 1 ? 's' : ''}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-blue-700">₹{Number(p.price).toLocaleString()}</p>
                    {p.mrp > 0 && p.mrp > p.price && (
                      <p className="text-xs text-gray-400 line-through">₹{Number(p.mrp).toLocaleString()}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      p.stock === 0 ? 'bg-red-100 text-red-600'
                      : p.stock <= 5 ? 'bg-orange-100 text-orange-600'
                      : 'bg-green-100 text-green-700'
                    }`}>
                      {p.stock === 0 ? 'Out of Stock' : p.stock + ' left'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-2 rounded-lg border border-blue-200 text-blue-500 hover:bg-blue-50 transition">
                        <FiEdit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.name)} className="p-2 rounded-lg border border-red-200 text-red-400 hover:bg-red-50 transition">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold font-serif text-blue-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => { setShowModal(false); setSaveStatus('') }} className="text-blue-300 hover:text-blue-600">
                <FiX size={22} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">

              {/* Product Name */}
              <div>
                <label className="text-xs font-semibold text-blue-700 block mb-1">Product Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Kanjivaram Silk Saree"
                  disabled={saving}
                  className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                />
              </div>

              {/* Price + MRP + Stock */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-blue-700 block mb-1">Sale Price (₹) *</label>
                  <input
                    type="number" min="0"
                    value={form.price}
                    onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                    placeholder="799"
                    disabled={saving}
                    className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-blue-700 block mb-1">MRP (₹)</label>
                  <input
                    type="number" min="0"
                    value={form.mrp}
                    onChange={e => setForm(p => ({ ...p, mrp: e.target.value }))}
                    placeholder="1799"
                    disabled={saving}
                    className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                  />
                  <p className="text-xs text-blue-300 mt-0.5">Crossed-out price</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-blue-700 block mb-1">Stock Qty *</label>
                  <input
                    type="number" min="0"
                    value={form.stock}
                    onChange={e => setForm(p => ({ ...p, stock: e.target.value }))}
                    placeholder="50"
                    disabled={saving}
                    className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-blue-700 block mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  disabled={saving}
                  className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-blue-700 block mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  placeholder="Product description..."
                  disabled={saving}
                  className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 resize-none disabled:bg-gray-50"
                />
              </div>

              {/* Size Chart Toggle */}
              <div className="flex items-center justify-between border border-blue-100 bg-blue-50 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-blue-800">Show Size Chart</p>
                  <p className="text-xs text-blue-400 mt-0.5">Turn OFF for sarees, dupattas, lehengas</p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setForm(p => ({ ...p, showSizeChart: !p.showSizeChart }))}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
                    form.showSizeChart ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                    form.showSizeChart ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              {/* Main Image */}
              <div>
                <label className="text-xs font-semibold text-blue-700 block mb-1">
                  Main Product Image {editingId ? '(leave blank to keep current)' : '*'}
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handleImageChange}
                  disabled={saving}
                  className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm disabled:bg-gray-50"
                />
                <p className="text-xs text-blue-300 mt-1">Max 20MB — JPG, PNG, WEBP</p>
                <div className="mt-3">
                  <label className="text-xs font-semibold text-blue-700 block mb-1">Main Image Colour Name</label>
                  <input
                    value={form.mainColorName}
                    onChange={e => setForm(p => ({ ...p, mainColorName: e.target.value }))}
                    placeholder="e.g. Maroon Red"
                    disabled={saving}
                    className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
                  />
                </div>
                {imagePreview && (
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-blue-200 flex-shrink-0">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <p className="text-xs text-blue-400">Will upload to Cloudinary on save</p>
                  </div>
                )}
              </div>

              {/* Color Variants */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
                    Colour Variants
                  </label>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setVariants(v => [...v, { colorName: '', file: null, preview: null, imageUrl: '' }])}
                    className="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50 transition"
                  >
                    + Add Colour
                  </button>
                </div>

                {variants.length === 0 ? (
                  <p className="text-xs text-blue-300 bg-blue-50 border border-blue-100 px-4 py-3 rounded-xl">
                    No colour variants added. Click "+ Add Colour" to add options like Maroon Red, Navy Blue etc.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {variants.map((v, i) => (
                      <div key={i} className="flex items-center gap-3 border border-blue-100 p-3 rounded-xl bg-blue-50">
                        {/* Thumbnail */}
                        <div className="w-12 h-14 rounded-lg overflow-hidden border border-blue-200 flex-shrink-0 bg-white">
                          {v.preview
                            ? <img src={v.preview} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-2xl">👗</div>
                          }
                        </div>
                        {/* Color name input */}
                        <input
                          value={v.colorName}
                          onChange={e => setVariants(vs => vs.map((x, j) => j === i ? { ...x, colorName: e.target.value } : x))}
                          placeholder="e.g. Maroon Red"
                          disabled={saving}
                          className="flex-1 border border-blue-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                        />
                        {/* Image upload */}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={saving}
                          onChange={e => {
                            const file = e.target.files[0]
                            if (!file) return
                            const reader = new FileReader()
                            reader.onload = ev => setVariants(vs => vs.map((x, j) => j === i ? { ...x, file, preview: ev.target.result } : x))
                            reader.readAsDataURL(file)
                          }}
                          className="text-xs text-blue-400 w-24"
                        />
                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => setVariants(vs => vs.filter((_, j) => j !== i))}
                          className="text-red-400 hover:text-red-600 transition flex-shrink-0"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Save status */}
              {saveStatus && (
                <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                  <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <span className="text-blue-700 text-sm font-medium">{saveStatus}</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setSaveStatus('') }}
                  disabled={saving}
                  className="flex-1 border border-blue-200 text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Please wait...</>
                  ) : editingId ? 'Save Changes' : 'Add Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}