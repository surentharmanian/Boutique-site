// pages/admin/orders/index.js
import { useEffect, useState } from 'react'
import AdminLayout from '../../../components/AdminLayout'
import { db } from '../../../lib/firebase'
import {
  collection, getDocs, updateDoc, doc,
  orderBy, query, getDoc, increment
} from 'firebase/firestore'
import toast from 'react-hot-toast'
import { FiEye, FiX } from 'react-icons/fi'

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const STATUS_STYLES = {
  pending:   'bg-amber-50 text-amber-700',
  confirmed: 'bg-blue-50 text-blue-700',
  shipped:   'bg-purple-50 text-purple-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-600',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewOrder, setViewOrder] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)

  async function fetchOrders() {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      const snap = await getDocs(q)
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  useEffect(() => { fetchOrders() }, [])

  async function updateStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId)
    if (!order) return

    const oldStatus = order.status || 'pending'
    if (oldStatus === newStatus) return

    setUpdatingId(orderId)
    try {
      // ── STOCK LOGIC ──────────────────────────────────────────
      // When admin CONFIRMS → reduce stock for each item
      if (newStatus === 'confirmed' && oldStatus !== 'confirmed') {
        for (const item of order.cartItems || []) {
          if (item.id) {
            const productRef = doc(db, 'products', item.id)
            const productSnap = await getDoc(productRef)
            if (productSnap.exists()) {
              const currentStock = productSnap.data().stock || 0
              const newStock = Math.max(0, currentStock - item.quantity)
              await updateDoc(productRef, { stock: newStock })
            }
          }
        }
        toast.success('Stock updated — items deducted from inventory')
      }

      // When CANCELLED → restock items (only if it was previously confirmed)
      if (newStatus === 'cancelled' && oldStatus === 'confirmed') {
        for (const item of order.cartItems || []) {
          if (item.id) {
            await updateDoc(doc(db, 'products', item.id), {
              stock: increment(item.quantity)
            })
          }
        }
        toast('Stock restored for cancelled order', { icon: '📦' })
      }
      // ────────────────────────────────────────────────────────

      await updateDoc(doc(db, 'orders', orderId), { status: newStatus })
      toast.success(`Order marked as ${newStatus}`)
      fetchOrders()
      if (viewOrder?.id === orderId) setViewOrder(prev => ({ ...prev, status: newStatus }))
    } catch (err) {
      console.error(err)
      toast.error('Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus)

  return (
    <AdminLayout title="Order Management">

      {/* Stats row */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {['all', ...STATUS_OPTIONS].map(s => {
          const count = s === 'all' ? orders.length : orders.filter(o => o.status === s).length
          return (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`border rounded-xl p-3 text-center transition ${
                filterStatus === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-blue-100 text-blue-700 hover:border-blue-300'
              }`}>
              <div className="text-xl font-bold">{count}</div>
              <div className="text-xs mt-0.5 capitalize">{s}</div>
            </button>
          )
        })}
      </div>

      {/* Stock info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-5 flex items-start gap-3">
        <span className="text-blue-500 text-lg flex-shrink-0">ℹ️</span>
        <p className="text-xs text-blue-600 leading-relaxed">
          <strong>Auto Stock:</strong> Stock reduces automatically when you mark an order as <strong>Confirmed</strong>. If you cancel a confirmed order, stock is automatically restored.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-blue-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-blue-100">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-blue-400 text-lg">No orders found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-blue-100 overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-blue-50 border-b border-blue-100">
              <tr>
                {['Order ID', 'Customer', 'Items', 'Payment', 'Total', 'Status', 'View'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-blue-700 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {filtered.map(order => (
                <tr key={order.id} className="hover:bg-blue-50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-blue-400">{order.id.slice(0, 8)}...</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-blue-900 text-sm">{order.customerInfo?.name}</p>
                    <p className="text-blue-400 text-xs">{order.customerInfo?.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-blue-500 text-xs">{order.cartItems?.length || 0} item(s)</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-1 rounded-full uppercase">
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-blue-700">₹{order.total?.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="relative">
                      <select
                        value={order.status || 'pending'}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        disabled={updatingId === order.id}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border-0 outline-none cursor-pointer disabled:opacity-50 capitalize ${STATUS_STYLES[order.status] || STATUS_STYLES.pending}`}
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s} value={s} className="bg-white text-gray-700 capitalize">{s}</option>
                        ))}
                      </select>
                      {updatingId === order.id && (
                        <span className="ml-1 inline-block w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setViewOrder(order)}
                      className="p-2 rounded-lg border border-blue-200 text-blue-500 hover:bg-blue-50 transition">
                      <FiEye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl border border-blue-100"
            style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-blue-100">
              <h2 className="font-serif text-xl font-bold text-blue-900">Order Details</h2>
              <button onClick={() => setViewOrder(null)} className="text-blue-300 hover:text-blue-600">
                <FiX size={20} />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              {/* Customer */}
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="font-semibold text-blue-700 mb-2 text-xs uppercase tracking-widest">Customer</p>
                <p className="text-blue-900 font-semibold">{viewOrder.customerInfo?.name}</p>
                <p className="text-blue-500 text-xs mt-0.5">{viewOrder.customerInfo?.phone}</p>
                <p className="text-blue-500 text-xs">{viewOrder.customerInfo?.email}</p>
                <p className="text-blue-400 text-xs mt-1 leading-relaxed">
                  {viewOrder.customerInfo?.address}, {viewOrder.customerInfo?.city},{' '}
                  {viewOrder.customerInfo?.state} — {viewOrder.customerInfo?.pincode}
                </p>
              </div>

              {/* Items */}
              <div>
                <p className="font-semibold text-blue-700 mb-2 text-xs uppercase tracking-widest">Items Ordered</p>
                <div className="space-y-2">
                  {viewOrder.cartItems?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 border border-blue-100 rounded-xl p-3">
                      <div className="w-10 h-12 rounded-lg bg-blue-50 overflow-hidden border border-blue-100 flex-shrink-0">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-lg">👗</div>}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-blue-900">{item.name}</p>
                        <p className="text-blue-400 text-xs">Size: {item.size} | Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-blue-700">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment */}
              <div className="bg-blue-50 rounded-xl p-4 space-y-1.5">
                <p className="font-semibold text-blue-700 mb-2 text-xs uppercase tracking-widest">Payment</p>
                <div className="flex justify-between text-blue-500">
                  <span>Method</span>
                  <span className="uppercase font-bold text-blue-800">{viewOrder.paymentMethod}</span>
                </div>
                {viewOrder.transactionId && (
                  <div className="flex justify-between text-blue-500">
                    <span>Txn ID</span>
                    <span className="font-mono text-xs">{viewOrder.transactionId}</span>
                  </div>
                )}
                <div className="flex justify-between text-blue-500">
                  <span>Shipping</span>
                  <span className={viewOrder.shipping === 0 ? 'text-green-600 font-semibold' : ''}>
                    {viewOrder.shipping === 0 ? 'FREE' : `₹${viewOrder.shipping}`}
                  </span>
                </div>
                {viewOrder.codFee > 0 && (
                  <div className="flex justify-between text-blue-500">
                    <span>COD Fee</span><span>₹{viewOrder.codFee}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-blue-900 pt-1 border-t border-blue-200">
                  <span>Total</span><span>₹{viewOrder.total?.toLocaleString()}</span>
                </div>
              </div>

              {/* Payment screenshot */}
              {viewOrder.paymentProofUrl && (
                <div>
                  <p className="font-semibold text-blue-700 mb-2 text-xs uppercase tracking-widest">Payment Screenshot</p>
                  <img src={viewOrder.paymentProofUrl} alt="Payment proof"
                    className="w-full rounded-xl border border-blue-100" />
                </div>
              )}

              {/* Update Status */}
              <div>
                <p className="font-semibold text-blue-700 mb-2 text-xs uppercase tracking-widest">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button key={s} onClick={() => updateStatus(viewOrder.id, s)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition ${
                        viewOrder.status === s
                          ? 'bg-blue-600 text-white'
                          : 'border border-blue-200 text-blue-600 hover:bg-blue-50'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
                {(viewOrder.status === 'pending' || viewOrder.status !== 'confirmed') && (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠️ Stock reduces when you mark as <strong>Confirmed</strong>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}