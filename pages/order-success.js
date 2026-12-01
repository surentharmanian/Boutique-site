// pages/order-success.js
import Link from 'next/link'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function OrderSuccess() {
  const router = useRouter()
  const { orderId } = router.query

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-blue-100 p-10 shadow-sm">
          <div className="text-7xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold font-serif text-blue-900 mb-3">Order Placed!</h1>
          <p className="text-blue-500 text-sm mb-6 leading-relaxed">
            Thank you for shopping with Priyam Boutique. Your order has been received and is being processed.
          </p>

          {orderId && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <p className="text-xs text-blue-400 mb-1">Your Order ID</p>
              <p className="font-mono font-bold text-blue-800 text-sm break-all">{orderId}</p>
              <p className="text-xs text-blue-400 mt-1">Save this for tracking your order</p>
            </div>
          )}

          <div className="space-y-3 text-sm text-blue-600 mb-8">
            <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-3">
              <span className="text-green-500 text-xl">✓</span>
              <span className="text-green-700">Order confirmed successfully</span>
            </div>
            <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-100 rounded-xl p-3">
              <span className="text-yellow-500 text-xl">⏳</span>
              <span className="text-yellow-700">Payment verification in progress (UPI orders)</span>
            </div>
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
              <span className="text-blue-500 text-xl">📦</span>
              <span className="text-blue-700">We will contact you on your phone before shipping</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/shop"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition btn-primary"
            >
              Continue Shopping
            </Link>
            <a
              href="https://wa.me/0461-000000"
              target="_blank"
              rel="noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition"
            >
              WhatsApp Us for Updates
            </a>
            <Link href="/" className="text-blue-400 hover:text-blue-600 text-sm transition">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
