// pages/checkout.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Script from 'next/script'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { db, storage } from '../lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import toast from 'react-hot-toast'
import { getSettings, DEFAULT_SETTINGS } from '../lib/settings'

export default function Checkout() {
  const router = useRouter()
  const { cart, cartTotal, clearCart } = useCart()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: '', state: 'Tamil Nadu', pincode: '' })
  const [payMethod, setPayMethod] = useState('razorpay')
  const [upiTxnId, setUpiTxnId] = useState('')
  const [upiScreenshot, setUpiScreenshot] = useState(null)
  const [loading, setLoading] = useState(false)
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SETTINGS)
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)

  useEffect(() => {
    getSettings().then(s => setSiteSettings(s))
  }, [])

  useEffect(() => {
    if (!siteSettings.codEnabled && payMethod === 'cod') setPayMethod('razorpay')
  }, [siteSettings.codEnabled, payMethod])

  const SHIPPING_FREE_ABOVE = siteSettings.freeShippingAbove
  const SHIPPING_CHARGE = siteSettings.shippingCharge
  const COD_FEE = siteSettings.codFee

  const shipping = cartTotal >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_CHARGE
  const codFee = payMethod === 'cod' ? COD_FEE : 0
  const total = cartTotal + shipping + codFee

  function handleChange(e) { setForm(p => ({ ...p, [e.target.name]: e.target.value })) }

  function validate() {
    if (!form.name || !form.phone || !form.address || !form.city || !form.pincode) { toast.error('Please fill all required fields'); return false }
    if (form.phone.length !== 10) { toast.error('Enter a valid 10-digit phone number'); return false }
    if (payMethod === 'upi' && !upiTxnId) { toast.error('Please enter your UPI Transaction ID'); return false }
    return true
  }

  async function handleRazorpay() {
    if (!validate()) return
    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      toast.error('Online payments are not configured. Please choose another payment method.')
      return
    }
    if (!razorpayLoaded || typeof window.Razorpay !== 'function') {
      toast.error('Online payment is still loading. Please try again.')
      return
    }

    setLoading(true)
    try {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: total * 100,
        currency: 'INR',
        name: 'Priyam Boutique',
        description: 'Order Payment',
        handler: async (response) => {
          try {
            await saveOrder({ transactionId: response.razorpay_payment_id, paymentProofUrl: '' })
          } catch (error) {
            console.error('Unable to save Razorpay order:', error)
            toast.error('Payment received, but your order could not be saved. Please contact support.')
            setLoading(false)
          }
        },
        prefill: { name: form.name, contact: form.phone, email: form.email },
        theme: { color: '#b8960c' },
        modal: { ondismiss: () => setLoading(false) },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', response => {
        console.error('Razorpay payment failed:', response.error)
        toast.error('Payment failed. Please try again.')
        setLoading(false)
      })
      rzp.open()
    } catch (error) {
      console.error('Unable to start Razorpay checkout:', error)
      toast.error('Unable to start payment. Please try again.')
      setLoading(false)
    }
  }

  async function handleUpiOrCod() {
    if (!validate()) return
    setLoading(true)
    try {
      let paymentProofUrl = ''
      if (payMethod === 'upi' && upiScreenshot) {
        const fileRef = ref(storage, `payments/${Date.now()}_${upiScreenshot.name}`)
        await uploadBytes(fileRef, upiScreenshot)
        paymentProofUrl = await getDownloadURL(fileRef)
      }
      await saveOrder({ transactionId: upiTxnId, paymentProofUrl })
    } catch (e) { toast.error('Something went wrong. Please try again.') } finally { setLoading(false) }
  }

  async function saveOrder({ transactionId, paymentProofUrl }) {
    const docRef = await addDoc(collection(db, 'orders'), {
      customerInfo: form, cartItems: cart, paymentMethod: payMethod,
      transactionId, paymentProofUrl, subtotal: cartTotal,
      shipping, codFee, total, status: 'pending', createdAt: serverTimestamp(),
    })
    clearCart()
    toast.success('Order placed successfully!')
    router.push(`/order-success?orderId=${docRef.id}`)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (payMethod === 'razorpay') await handleRazorpay()
    else await handleUpiOrCod()
  }

  if (cart.length === 0) return (
    <div className="min-h-screen bg-cream"><Navbar />
      <div className="text-center py-32"><p className="text-muted mb-4 font-serif text-xl">Your bag is empty</p>
        <Link href="/shop" className="btn-luxury btn-dark">Go to Shop</Link></div><Footer /></div>
  )

  const inputClass = "w-full border border-cream-border bg-white px-4 py-3 text-sm outline-none focus:border-charcoal transition text-charcoal placeholder-muted"

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
        onError={() => {
          setRazorpayLoaded(false)
          toast.error('Unable to load online payments. Please try another method.')
        }}
      />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-serif text-3xl font-bold text-charcoal mb-8">Checkout</h1>
        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1 space-y-6">
            {/* Delivery Info */}
            <div className="bg-white border border-cream-border p-6">
              <h2 className="font-serif text-lg font-bold text-charcoal mb-5 pb-3 border-b border-cream-border">Delivery Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'name', label: 'Full Name *', placeholder: 'Your Name' },
                  { name: 'phone', label: 'Phone *', placeholder: 'Your Number', type: 'tel' },
                  { name: 'email', label: 'Email (optional)', placeholder: 'you@email.com', type: 'email' },
                  { name: 'city', label: 'City *', placeholder: 'Tuticorin' },
                  { name: 'state', label: 'State *', placeholder: 'Tamil Nadu' },
                  { name: 'pincode', label: 'Pincode *', placeholder: '600001' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="text-xs font-semibold text-charcoal tracking-widest uppercase block mb-1.5">{f.label}</label>
                    <input name={f.name} value={form[f.name]} onChange={handleChange} type={f.type || 'text'} placeholder={f.placeholder} className={inputClass} />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-charcoal tracking-widest uppercase block mb-1.5">Full Address *</label>
                  <textarea name="address" value={form.address} onChange={handleChange} rows={2} placeholder="Door No, Street, Area..." className={inputClass + ' resize-none'} />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white border border-cream-border p-6">
              <h2 className="font-serif text-lg font-bold text-charcoal mb-5 pb-3 border-b border-cream-border">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { id: 'razorpay', label: 'Pay Online (Razorpay)', sub: 'Credit/Debit Card, UPI, Net Banking — Secure & Instant' },
                  { id: 'upi', label: 'Manual UPI Transfer', sub: 'Transfer to our UPI ID and upload payment screenshot' },
                  { id: 'cod', label: 'Cash on Delivery', sub: `Pay when delivered — ₹${COD_FEE} extra COD fee applies` },
                ].filter(m => m.id !== 'cod' || siteSettings.codEnabled).map(m => (
                  <label key={m.id} className={`flex items-start gap-4 border p-4 cursor-pointer transition ${payMethod === m.id ? 'border-charcoal bg-cream-dark' : 'border-cream-border hover:border-muted'}`}>
                    <input type="radio" name="payment" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} className="mt-1" />
                    <div>
                      <p className="font-medium text-charcoal text-sm">{m.label}</p>
                      <p className="text-muted text-xs mt-0.5">{m.sub}</p>
                    </div>
                  </label>
                ))}
              </div>

              {payMethod === 'upi' && (
                <div className="mt-4 p-4 bg-cream-dark border border-cream-border space-y-3">
                  <div className="text-center p-3 bg-white border border-cream-border">
                    <p className="text-xs text-muted mb-1">Pay to this UPI ID</p>
                    <p className="font-serif font-bold text-charcoal text-lg tracking-wider">priyamboutique@upi</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-charcoal uppercase tracking-widest block mb-1.5">Transaction ID *</label>
                    <input value={upiTxnId} onChange={e => setUpiTxnId(e.target.value)} placeholder="Enter UPI Transaction ID" className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-charcoal uppercase tracking-widest block mb-1.5">Upload Screenshot (optional)</label>
                    <input type="file" accept="image/*" onChange={e => setUpiScreenshot(e.target.files[0])} className="w-full border border-cream-border px-3 py-2.5 text-sm text-muted bg-white" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="lg:w-80">
            <div className="bg-white border border-cream-border p-6 sticky top-24">
              <h2 className="font-serif text-lg font-bold text-charcoal mb-4 pb-3 border-b border-cream-border">Order Summary</h2>
              <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                {cart.map(item => (
                  <div key={`${item.id}-${item.size}`} className="flex justify-between text-sm">
                    <span className="text-muted flex-1 pr-2 truncate">{item.name} ({item.size}) ×{item.quantity}</span>
                    <span className="font-medium text-charcoal">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-cream-border pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-muted"><span>Subtotal</span><span className="text-charcoal">₹{cartTotal.toLocaleString()}</span></div>
                <div className="flex justify-between text-muted"><span>Shipping</span><span className={shipping === 0 ? 'text-green-700 font-medium' : 'text-charcoal'}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
                {codFee > 0 && <div className="flex justify-between text-muted"><span>COD Fee</span><span className="text-charcoal">₹{codFee}</span></div>}
                <div className="flex justify-between font-bold text-charcoal text-base pt-2 border-t border-cream-border"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-luxury btn-dark w-full mt-5 flex items-center justify-center gap-2">
                {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : payMethod === 'razorpay' ? 'Pay Now →' : 'Place Order →'}
              </button>
            </div>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  )
}