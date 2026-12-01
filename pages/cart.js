// pages/cart.js
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { db } from '../lib/firebase'
import {
  collection, query, where, getDocs,
  updateDoc, doc, getDoc, orderBy
} from 'firebase/firestore'
import toast from 'react-hot-toast'
import {
  FiTrash2, FiShoppingBag, FiSearch,
  FiPackage, FiTruck, FiCheckCircle,
  FiClock, FiXCircle, FiX
} from 'react-icons/fi'

const SHIPPING_FREE_ABOVE = 999
const SHIPPING_CHARGE = 80

// ─── STATUS CONFIG ────────────────────────────────────────
const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered']
const STATUS_INFO = {
  pending:   { label: 'Order Placed',     icon: '🕐', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  confirmed: { label: 'Confirmed',        icon: '✅', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  shipped:   { label: 'Out for Delivery', icon: '🚚', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  delivered: { label: 'Delivered',        icon: '🎉', color: 'bg-green-100 text-green-700 border-green-200' },
  cancelled: { label: 'Cancelled',        icon: '❌', color: 'bg-red-100 text-red-600 border-red-200' },
}

function formatDate(ts) {
  if (!ts?.seconds) return ''
  return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// ─── MY ORDERS TAB ───────────────────────────────────────
function MyOrdersTab() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [cancelling, setCancelling] = useState(null)

  async function handleSearch(e) {
    e.preventDefault()
    const cleaned = phone.trim().replace(/\D/g, '').slice(-10)
    if (cleaned.length !== 10) { toast.error('Enter a valid 10-digit phone number'); return }
    setLoading(true)
    setSearched(false)
    setOrders([])
    try {
      const q = query(
        collection(db, 'orders'),
        where('customerInfo.phone', '==', cleaned),
        orderBy('createdAt', 'desc')
      )
      const snap = await getDocs(q)
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setSearched(true)
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) return
    setCancelling(orderId)
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        cancelledBy: 'customer',
        cancelledAt: new Date(),
      })
      toast.success('Order cancelled successfully')
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o))
    } catch (err) {
      console.error(err)
      toast.error('Failed to cancel. Please WhatsApp us.')
    } finally {
      setCancelling(null)
    }
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-blue-900 mb-6">My Orders</h2>

      {/* Phone Search */}
      <div className="bg-white rounded-2xl border border-blue-100 p-5 mb-6">
        <p className="text-sm font-semibold text-blue-800 mb-3">Enter your registered phone number</p>
        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="e.g. 0461-00000"
            type="tel"
            maxLength={10}
            className="flex-1 border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
          />
          <button type="submit" disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-5 py-2.5 rounded-xl transition flex items-center gap-2">
            {loading
              ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><FiSearch size={15} /> Search</>
            }
          </button>
        </form>
      </div>

      {/* No results */}
      {searched && orders.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-blue-100">
          <div className="text-5xl mb-3">📦</div>
          <p className="font-serif text-lg text-blue-900 mb-1">No orders found</p>
          <p className="text-blue-400 text-sm mb-4">Make sure you enter the phone number used while ordering</p>
          <a href="https://wa.me/0461-00000" target="_blank" rel="noreferrer"
            className="inline-block bg-green-500 text-white font-bold px-5 py-2 rounded-full text-sm hover:bg-green-600 transition">
            💬 WhatsApp for Help
          </a>
        </div>
      )}

      {/* Orders list */}
      <div className="space-y-5">
        {orders.map(order => {
          const status = order.status || 'pending'
          const isCancelled = status === 'cancelled'
          const canCancel = status === 'pending'
          const statusInfo = STATUS_INFO[status] || STATUS_INFO.pending
          const stepIndex = STATUS_STEPS.indexOf(status)

          return (
            <div key={order.id} className="bg-white rounded-2xl border border-blue-100 overflow-hidden">
              {/* Header */}
              <div className="px-5 py-4 bg-blue-50 border-b border-blue-100 flex justify-between items-start flex-wrap gap-3">
                <div>
                  <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-0.5">Order ID</p>
                  <p className="font-mono text-xs font-bold text-blue-800 break-all">{order.id}</p>
                  <p className="text-xs text-blue-400 mt-1">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.color}`}>
                    {statusInfo.icon} {statusInfo.label}
                  </span>
                  {canCancel && (
                    <button onClick={() => handleCancel(order.id)} disabled={cancelling === order.id}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1 rounded-full transition disabled:opacity-50">
                      {cancelling === order.id
                        ? <span className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                        : <FiX size={12} />}
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              {!isCancelled && stepIndex >= 0 && (
                <div className="px-5 py-5 border-b border-blue-50">
                  <div className="relative">
                    <div className="absolute top-5 left-0 right-0 h-1 bg-blue-100 rounded-full" />
                    <div className="absolute top-5 left-0 h-1 bg-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%` }} />
                    <div className="relative flex justify-between">
                      {STATUS_STEPS.map((step, i) => {
                        const done = i <= stepIndex
                        const current = i === stepIndex
                        const icons = [<FiClock size={14} />, <FiPackage size={14} />, <FiTruck size={14} />, <FiCheckCircle size={14} />]
                        return (
                          <div key={step} className="flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                              done ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-200 text-blue-300'
                            } ${current ? 'ring-4 ring-blue-100' : ''}`}>
                              {icons[i]}
                            </div>
                            <p className={`text-xs font-medium text-center max-w-[60px] leading-tight ${done ? 'text-blue-700' : 'text-blue-300'}`}>
                              {STATUS_INFO[step]?.label}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Cancelled banner */}
              {isCancelled && (
                <div className="mx-5 my-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center gap-2">
                  <FiXCircle size={16} className="text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-600 font-medium">
                    {order.cancelledBy === 'customer' ? 'Cancelled by you' : 'Cancelled by store'}
                  </p>
                </div>
              )}

              {/* Items */}
              <div className="px-5 py-4 border-b border-blue-50">
                <div className="space-y-3">
                  {order.cartItems?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-12 h-14 rounded-lg bg-blue-50 overflow-hidden border border-blue-100 flex-shrink-0">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-blue-900">{item.name}</p>
                        <p className="text-xs text-blue-400 mt-0.5">Size: {item.size} · Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-blue-700">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 flex justify-between items-center bg-blue-50">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs text-blue-400">Total:</span>
                  <span className="text-base font-bold text-blue-800">₹{order.total?.toLocaleString()}</span>
                  <span className="text-xs text-blue-400 uppercase">{order.paymentMethod}</span>
                </div>
                <a href={`https://wa.me/0461-00000?text=Hi! Query about order ${order.id}`}
                  target="_blank" rel="noreferrer"
                  className="text-xs text-green-600 font-semibold hover:text-green-700 transition">
                  💬 Need Help?
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── TRACK ORDER TAB ─────────────────────────────────────
function TrackOrderTab() {
  const [input, setInput] = useState('')
  const [searchType, setSearchType] = useState('orderId')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  async function handleSearch(e) {
    e.preventDefault()
    if (!input.trim()) { toast.error('Please enter your Order ID or phone number'); return }
    setLoading(true)
    setSearched(false)
    setOrders([])
    try {
      let found = []
      if (searchType === 'orderId') {
        const docSnap = await getDoc(doc(db, 'orders', input.trim()))
        if (docSnap.exists()) found = [{ id: docSnap.id, ...docSnap.data() }]
      } else {
        const q = query(collection(db, 'orders'), where('customerInfo.phone', '==', input.trim()))
        const snap = await getDocs(q)
        found = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        found.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
      }
      setOrders(found)
      setSearched(true)
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-blue-900 mb-6">Track Your Order</h2>

      <div className="bg-white rounded-2xl border border-blue-100 p-5 mb-6">
        {/* Toggle */}
        <div className="flex gap-2 mb-4">
          {[{ key: 'orderId', label: 'Order ID' }, { key: 'phone', label: 'Phone Number' }].map(opt => (
            <button key={opt.key} onClick={() => { setSearchType(opt.key); setInput(''); setOrders([]); setSearched(false) }}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
                searchType === opt.key ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-500 hover:bg-blue-100'
              }`}>
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-3">
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder={searchType === 'orderId' ? 'Enter your Order ID...' : 'Enter phone number...'}
            className="flex-1 border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition" />
          <button type="submit" disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-5 py-2.5 rounded-xl transition flex items-center gap-2">
            {loading
              ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><FiSearch size={15} /> Track</>}
          </button>
        </form>
      </div>

      {searched && orders.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-blue-100">
          <div className="text-5xl mb-3">🔍</div>
          <p className="font-serif text-lg text-blue-900 mb-1">No orders found</p>
          <p className="text-blue-400 text-sm">Check your Order ID from the confirmation page</p>
        </div>
      )}

      <div className="space-y-5">
        {orders.map(order => {
          const status = order.status || 'pending'
          const isCancelled = status === 'cancelled'
          const statusInfo = STATUS_INFO[status] || STATUS_INFO.pending
          const stepIndex = STATUS_STEPS.indexOf(status)

          return (
            <div key={order.id} className="bg-white rounded-2xl border border-blue-100 overflow-hidden">
              {/* Header */}
              <div className="px-5 py-4 bg-blue-50 border-b border-blue-100 flex justify-between items-start flex-wrap gap-3">
                <div>
                  <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-0.5">Order ID</p>
                  <p className="font-mono text-xs font-bold text-blue-800 break-all">{order.id}</p>
                  <p className="text-xs text-blue-400 mt-1">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.color}`}>
                  {statusInfo.icon} {statusInfo.label}
                </span>
              </div>

              {/* Progress */}
              {!isCancelled && stepIndex >= 0 && (
                <div className="px-5 py-5 border-b border-blue-50">
                  <div className="relative">
                    <div className="absolute top-5 left-0 right-0 h-1 bg-blue-100 rounded-full" />
                    <div className="absolute top-5 left-0 h-1 bg-blue-500 rounded-full transition-all"
                      style={{ width: `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%` }} />
                    <div className="relative flex justify-between">
                      {STATUS_STEPS.map((step, i) => {
                        const done = i <= stepIndex
                        const icons = [<FiClock size={14} />, <FiPackage size={14} />, <FiTruck size={14} />, <FiCheckCircle size={14} />]
                        return (
                          <div key={step} className="flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                              done ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-200 text-blue-300'
                            } ${i === stepIndex ? 'ring-4 ring-blue-100' : ''}`}>
                              {icons[i]}
                            </div>
                            <p className={`text-xs font-medium text-center max-w-[60px] leading-tight ${done ? 'text-blue-700' : 'text-blue-300'}`}>
                              {STATUS_INFO[step]?.label}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Delivery address */}
              <div className="px-5 py-4 border-b border-blue-50">
                <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-2">Delivery To</p>
                <p className="text-sm font-semibold text-blue-900">{order.customerInfo?.name}</p>
                <p className="text-xs text-blue-400 mt-0.5 leading-relaxed">
                  {order.customerInfo?.address}, {order.customerInfo?.city}, {order.customerInfo?.state} — {order.customerInfo?.pincode}
                </p>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 flex justify-between items-center bg-blue-50">
                <span className="text-sm font-bold text-blue-800">₹{order.total?.toLocaleString()}</span>
                <a href={`https://wa.me/0461-00000?text=Hi! Query about order ${order.id}`}
                  target="_blank" rel="noreferrer"
                  className="text-xs text-green-600 font-semibold hover:text-green-700 transition">
                  💬 WhatsApp Support
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── MAIN CART PAGE ───────────────────────────────────────
export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart()
  const [activeTab, setActiveTab] = useState('cart')

  const shipping = cartTotal >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_CHARGE
  const total = cartTotal + shipping

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Tab Switcher */}
        <div className="flex gap-1 bg-white border border-blue-100 rounded-2xl p-1.5 mb-8 w-fit">
          {[
            { key: 'cart', label: '🛒 Cart', count: cart.length },
            { key: 'orders', label: '📦 My Orders' },
            { key: 'track', label: '🔍 Track Order' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-blue-500 hover:text-blue-700 hover:bg-blue-50'
              }`}>
              {tab.label}
              {tab.count > 0 && (
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key ? 'bg-white text-blue-600' : 'bg-blue-100 text-blue-600'
                }`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── CART TAB ── */}
        {activeTab === 'cart' && (
          <>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-blue-100">
                <div className="text-7xl mb-6">🛍️</div>
                <h2 className="font-serif text-2xl text-blue-900 mb-3">Your bag is empty</h2>
                <p className="text-blue-400 mb-6 text-sm">Add some beautiful products to get started</p>
                <Link href="/shop" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-full transition">
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Items */}
                <div className="flex-1 space-y-4">
                  {cart.map(item => (
                    <div key={`${item.id}-${item.size}`} className="bg-white border border-blue-100 rounded-2xl p-5 flex gap-4 items-center">
                      <div className="relative w-20 h-24 flex-shrink-0 bg-blue-50 overflow-hidden rounded-xl border border-blue-100">
                        {item.imageUrl
                          ? <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="80px" />
                          : <div className="w-full h-full flex items-center justify-center text-3xl">👗</div>}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-blue-400 font-semibold uppercase tracking-widest mb-1">{item.category}</p>
                        <p className="font-semibold text-blue-900 text-sm leading-snug">{item.name}</p>
                        <p className="text-xs text-blue-400 mt-1">Size: {item.size}</p>
                        <p className="font-bold text-blue-600 mt-1.5">₹{item.price?.toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-2 border border-blue-200 rounded-xl px-1">
                        <button onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)} className="w-8 h-9 text-blue-700 font-bold hover:text-blue-900 transition">−</button>
                        <span className="font-bold text-blue-900 w-4 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)} className="w-8 h-9 text-blue-700 font-bold hover:text-blue-900 transition">+</button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-blue-900">₹{(item.price * item.quantity).toLocaleString()}</p>
                        <button onClick={() => removeFromCart(item.id, item.size)} className="mt-2 text-blue-300 hover:text-red-500 transition">
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="lg:w-80">
                  <div className="bg-white border border-blue-100 rounded-2xl p-6 sticky top-24">
                    <h2 className="font-serif text-lg font-bold text-blue-900 mb-5 pb-4 border-b border-blue-100">Order Summary</h2>
                    <div className="space-y-3 text-sm mb-5">
                      <div className="flex justify-between text-blue-500">
                        <span>Subtotal ({cart.length} items)</span>
                        <span className="text-blue-800 font-medium">₹{cartTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-blue-500">
                        <span>Shipping</span>
                        <span className={shipping === 0 ? 'text-green-600 font-semibold' : 'text-blue-800 font-medium'}>
                          {shipping === 0 ? 'FREE' : `₹${shipping}`}
                        </span>
                      </div>
                      {shipping > 0 && (
                        <p className="text-xs text-blue-400 bg-blue-50 rounded-lg p-2">
                          Add ₹{(SHIPPING_FREE_ABOVE - cartTotal).toLocaleString()} more for free shipping
                        </p>
                      )}
                      <div className="flex justify-between font-bold text-blue-900 text-base pt-3 border-t border-blue-100">
                        <span>Total</span>
                        <span>₹{total.toLocaleString()}</span>
                      </div>
                    </div>
                    <Link href="/checkout"
                      className="w-full block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition">
                      Proceed to Checkout →
                    </Link>
                    <Link href="/shop"
                      className="w-full block text-center border border-blue-200 text-blue-600 hover:bg-blue-50 font-semibold py-2.5 rounded-xl transition mt-3 text-sm">
                      <FiShoppingBag className="inline mr-1.5" size={14} />
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── MY ORDERS TAB ── */}
        {activeTab === 'orders' && <MyOrdersTab />}

        {/* ── TRACK ORDER TAB ── */}
        {activeTab === 'track' && <TrackOrderTab />}

      </div>
      <Footer />
    </div>
  )
}