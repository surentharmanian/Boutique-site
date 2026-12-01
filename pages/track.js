// pages/track.js
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { db } from '../lib/firebase'
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore'
import { FiSearch, FiPackage, FiTruck, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi'

const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered']

const STATUS_INFO = {
  pending: {
    label: 'Order Placed',
    sub: 'Your order has been received and is awaiting confirmation',
    icon: <FiClock size={22} />,
    color: 'bg-yellow-500',
    textColor: 'text-yellow-600',
    bgLight: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
  },
  confirmed: {
    label: 'Order Confirmed',
    sub: 'Your order has been confirmed and is being prepared',
    icon: <FiPackage size={22} />,
    color: 'bg-blue-500',
    textColor: 'text-blue-600',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-200',
  },
  shipped: {
    label: 'Out for Delivery',
    sub: 'Your order is on its way to you',
    icon: <FiTruck size={22} />,
    color: 'bg-purple-500',
    textColor: 'text-purple-600',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
  delivered: {
    label: 'Delivered',
    sub: 'Your order has been delivered successfully',
    icon: <FiCheckCircle size={22} />,
    color: 'bg-green-500',
    textColor: 'text-green-600',
    bgLight: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  cancelled: {
    label: 'Cancelled',
    sub: 'This order has been cancelled',
    icon: <FiXCircle size={22} />,
    color: 'bg-red-500',
    textColor: 'text-red-600',
    bgLight: 'bg-red-50',
    borderColor: 'border-red-200',
  },
}

export default function TrackOrder() {
  const [input, setInput] = useState('')
  const [searchType, setSearchType] = useState('orderId') // 'orderId' or 'phone'
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e.preventDefault()
    if (!input.trim()) { setError('Please enter your Order ID or phone number'); return }
    setLoading(true)
    setSearched(false)
    setOrders([])
    setError('')

    try {
      let found = []

      if (searchType === 'orderId') {
        // Search by exact order document ID
        const docSnap = await getDoc(doc(db, 'orders', input.trim()))
        if (docSnap.exists()) {
          found = [{ id: docSnap.id, ...docSnap.data() }]
        }
      } else {
        // Search by phone number
        const q = query(
          collection(db, 'orders'),
          where('customerInfo.phone', '==', input.trim())
        )
        const snap = await getDocs(q)
        found = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        // Sort by newest first
        found.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
      }

      setOrders(found)
      setSearched(true)
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function getStepIndex(status) {
    const idx = STATUS_STEPS.indexOf(status)
    return idx === -1 ? 0 : idx
  }

  function formatDate(timestamp) {
    if (!timestamp?.seconds) return ''
    return new Date(timestamp.seconds * 1000).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    })
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />

      {/* Header */}
      <div className="bg-blue-700 text-white py-10 px-4 text-center">
        <p className="text-xs text-yellow-300 tracking-[0.3em] uppercase font-medium mb-2">Priyam Boutique</p>
        <h1 className="font-serif text-4xl font-bold mb-2">Track Your Order</h1>
        <p className="text-blue-200 text-sm">Enter your Order ID or registered phone number</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">

        {/* Search Box */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6 mb-6 shadow-sm">

          {/* Toggle — Order ID or Phone */}
          <div className="flex gap-2 mb-5">
            {[
              { key: 'orderId', label: 'Order ID' },
              { key: 'phone', label: 'Phone Number' },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={() => { setSearchType(opt.key); setInput(''); setOrders([]); setSearched(false) }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                  searchType === opt.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-500 hover:bg-blue-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={searchType === 'orderId' ? 'e.g. abc123xyz...' : 'e.g. 0461-00000'}
              className="flex-1 border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
            >
              {loading
                ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><FiSearch size={16} /> Search</>
              }
            </button>
          </form>

          {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
        </div>

        {/* Results */}
        {searched && orders.length === 0 && (
          <div className="text-center py-14 bg-white rounded-2xl border border-blue-100">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-serif text-xl text-blue-900 mb-2">No orders found</p>
            <p className="text-blue-400 text-sm">
              {searchType === 'orderId'
                ? 'Check your Order ID from the confirmation page or email'
                : 'Make sure you enter the phone number used while ordering'
              }
            </p>
          </div>
        )}

        {orders.map(order => {
          const status = order.status || 'pending'
          const isCancelled = status === 'cancelled'
          const statusInfo = STATUS_INFO[status] || STATUS_INFO.pending
          const stepIndex = getStepIndex(status)

          return (
            <div key={order.id} className="bg-white rounded-2xl border border-blue-100 overflow-hidden mb-5 shadow-sm">

              {/* Order Header */}
              <div className={`${statusInfo.bgLight} ${statusInfo.borderColor} border-b px-6 py-4 flex justify-between items-center flex-wrap gap-3`}>
                <div>
                  <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-0.5">Order ID</p>
                  <p className="font-mono text-sm font-bold text-blue-900 break-all">{order.id}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${statusInfo.textColor} ${statusInfo.bgLight} border ${statusInfo.borderColor}`}>
                    {statusInfo.icon && <span className="w-3.5 h-3.5">{statusInfo.icon}</span>}
                    {statusInfo.label}
                  </span>
                  <p className="text-xs text-blue-400 mt-1">{formatDate(order.createdAt)}</p>
                </div>
              </div>

              {/* Progress Bar — only for non-cancelled */}
              {!isCancelled && (
                <div className="px-6 py-6 border-b border-blue-50">
                  <div className="relative">
                    {/* Background line */}
                    <div className="absolute top-5 left-0 right-0 h-1 bg-blue-100 rounded-full" />
                    {/* Progress line */}
                    <div
                      className="absolute top-5 left-0 h-1 bg-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
                    />
                    {/* Steps */}
                    <div className="relative flex justify-between">
                      {STATUS_STEPS.map((step, i) => {
                        const done = i <= stepIndex
                        const current = i === stepIndex
                        return (
                          <div key={step} className="flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                              done
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-white border-blue-200 text-blue-300'
                            } ${current ? 'ring-4 ring-blue-100' : ''}`}>
                              {i === 0 && <FiClock size={16} />}
                              {i === 1 && <FiPackage size={16} />}
                              {i === 2 && <FiTruck size={16} />}
                              {i === 3 && <FiCheckCircle size={16} />}
                            </div>
                            <p className={`text-xs font-semibold text-center leading-tight max-w-[64px] ${
                              done ? 'text-blue-700' : 'text-blue-300'
                            }`}>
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
                <div className="mx-6 my-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3">
                  <FiXCircle size={18} className="text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-600 font-medium">This order has been cancelled</p>
                </div>
              )}

              {/* Status message */}
              <div className="px-6 py-3 border-b border-blue-50">
                <p className="text-sm text-blue-600 font-medium">{statusInfo.sub}</p>
              </div>

              {/* Order Items */}
              <div className="px-6 py-4 border-b border-blue-50">
                <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-3">Items Ordered</p>
                <div className="space-y-3">
                  {order.cartItems?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-12 h-14 rounded-lg bg-blue-50 overflow-hidden border border-blue-100 flex-shrink-0">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>
                        }
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-blue-900">{item.name}</p>
                        <p className="text-xs text-blue-400 mt-0.5">
                          Size: {item.size} &nbsp;·&nbsp; Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-blue-700">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary + Delivery Info */}
              <div className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-2">Delivery Address</p>
                  <p className="text-sm text-blue-800 font-semibold">{order.customerInfo?.name}</p>
                  <p className="text-xs text-blue-500 mt-0.5 leading-relaxed">
                    {order.customerInfo?.address}, {order.customerInfo?.city},<br />
                    {order.customerInfo?.state} — {order.customerInfo?.pincode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-2">Payment Summary</p>
                  <div className="space-y-1 text-xs text-blue-500">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>₹{order.subtotal?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className={order.shipping === 0 ? 'text-green-600 font-semibold' : ''}>
                        {order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}
                      </span>
                    </div>
                    {order.codFee > 0 && (
                      <div className="flex justify-between">
                        <span>COD Fee</span>
                        <span>₹{order.codFee}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-blue-800 pt-1 border-t border-blue-100">
                      <span>Total</span>
                      <span>₹{order.total?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div className="px-6 py-3 bg-blue-50 border-t border-blue-100 flex justify-between items-center">
                <span className="text-xs text-blue-400">Payment: <span className="font-semibold text-blue-700 uppercase">{order.paymentMethod}</span></span>
                <a
                  href={`https://wa.me/0461-00000?text=Hi! I have a query about my order ${order.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-green-600 font-semibold hover:text-green-700 transition flex items-center gap-1"
                >
                  💬 WhatsApp Support
                </a>
              </div>

            </div>
          )
        })}

      </div>
      <Footer />
    </div>
  )
}