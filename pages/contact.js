// pages/contact.js
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { db } from '../lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import toast from 'react-hot-toast'
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook, FiClock } from 'react-icons/fi'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.message) {
      toast.error('Please enter your name and message')
      return
    }
    setLoading(true)
    try {
      await addDoc(collection(db, 'contacts'), { ...form, createdAt: serverTimestamp() })
      setSent(true)
      toast.success('Message sent! We will reply soon.')
    } catch (err) {
      toast.error('Failed to send. Please try WhatsApp.')
    } finally {
      setLoading(false)
    }
  }

//   return (
//     <div className="min-h-screen bg-blue-50">
//       <Navbar />

//       {/* Hero */}
//       <div className="bg-blue-700 text-white py-12 px-4 text-center">
//         <h1 className="text-4xl font-bold font-serif mb-2">Contact Us</h1>
//         <p className="text-blue-200 text-sm">We'd love to hear from you. Reach out anytime!</p>
//       </div>

//       <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-10">
//         {/* Contact Form */}
//         <div className="bg-white rounded-2xl border border-blue-100 p-8">
//           <h2 className="text-xl font-bold font-serif text-blue-900 mb-6">Send a Message</h2>

//           {sent ? (
//             <div className="text-center py-8">
//               <div className="text-5xl mb-4">✉️</div>
//               <h3 className="font-bold text-blue-900 text-lg mb-2">Message Sent!</h3>
//               <p className="text-blue-400 text-sm">We'll get back to you within 24 hours.</p>
//               <button onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }) }} className="mt-4 text-blue-600 underline text-sm">
//                 Send another message
//               </button>
//             </div>
//           ) : (
//             <form onSubmit={handleSubmit} className="space-y-4">
//               {[
//                 { name: 'name', label: 'Your Name *', placeholder: 'Your Name' },
//                 { name: 'email', label: 'Email Address', placeholder: 'you@email.com', type: 'email' },
//                 { name: 'phone', label: 'Phone Number', placeholder: 'Your Number', type: 'tel' },
//               ].map(f => (
//                 <div key={f.name}>
//                   <label className="text-xs font-semibold text-blue-700 block mb-1">{f.label}</label>
//                   <input
//                     name={f.name}
//                     value={form[f.name]}
//                     onChange={handleChange}
//                     type={f.type || 'text'}
//                     placeholder={f.placeholder}
//                     className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>
//               ))}
//               <div>
//                 <label className="text-xs font-semibold text-blue-700 block mb-1">Message *</label>
//                 <textarea
//                   name="message"
//                   value={form.message}
//                   onChange={handleChange}
//                   rows={4}
//                   placeholder="How can we help you?"
//                   className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 resize-none"
//                 />
//               </div>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl transition btn-primary flex items-center justify-center gap-2"
//               >
//                 {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Send Message'}
//               </button>
//             </form>
//           )}
//         </div>

//         {/* Contact Details */}
//         <div className="space-y-5">
//           {[
//             { icon: '📞', title: 'Phone', info: '+91 0461-00000', sub: 'Mon–Sat, 10am–7pm' },
//             { icon: '📧', title: 'Email', info: 'priyamboutique@gmail.com', sub: 'We reply within 24 hours' },
//             { icon: '📍', title: 'Address', info: 'Priyam Boutique, Tuticorin', sub: 'Tamil Nadu, India - 600001' },
//           ].map(c => (
//             <div key={c.title} className="bg-white rounded-2xl border border-blue-100 p-5 flex items-start gap-4">
//               <div className="text-3xl">{c.icon}</div>
//               <div>
//                 <p className="font-bold text-blue-900 text-sm">{c.title}</p>
//                 <p className="text-blue-700 text-sm mt-0.5">{c.info}</p>
//                 <p className="text-blue-400 text-xs mt-0.5">{c.sub}</p>
//               </div>
//             </div>
//           ))}

//           {/* WhatsApp CTA */}
//           <div className="bg-green-500 rounded-2xl p-6 text-white text-center">
//             <div className="text-4xl mb-3">💬</div>
//             <p className="font-bold text-lg mb-1">Chat on WhatsApp</p>
//             <p className="text-green-100 text-sm mb-4">Get instant replies on WhatsApp!</p>
//             <a
//               href="https://wa.me/910461-000000?text=Hi%20Priyam%20Boutique!%20I%20have%20a%20question."
//               target="_blank"
//               rel="noreferrer"
//               className="inline-block bg-white text-green-600 font-bold px-6 py-2.5 rounded-full hover:bg-green-50 transition text-sm"
//             >
//               WhatsApp Us Now →
//             </a>
//           </div>
//         </div>
//       </div>

//       <Footer />
//     </div>
//   )
// }
// Replace everything from return ( to the end with:
  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />

      {/* Page Header */}
      <div className="bg-blue-700 text-white py-10 px-4 text-center">
        <p className="text-xs text-yellow-300 tracking-[0.3em] uppercase font-medium mb-2">Get in Touch</p>
        <h1 className="font-serif text-4xl font-bold">Contact Us</h1>
        <p className="text-blue-200 text-sm mt-2">We'd love to hear from you</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* TOP ROW — Contact Info (left) + Map (right) — matches screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* LEFT — Contact info card exactly like screenshot */}
          <div className="bg-white rounded-2xl border border-blue-100 p-8">

            {/* Address + Phone row */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <FiMapPin size={16} className="text-blue-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Address</p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Priyam Boutique,<br />Tuticorin<br />Tamil Nadu
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <FiPhone size={16} className="text-blue-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Phone / WhatsApp</p>
                  <a href="tel:+910461-000000" className="text-sm text-gray-600 hover:text-blue-600 transition">
                    +91 0461-000000
                  </a>
                </div>
              </div>
            </div>

            {/* Email row */}
            <div className="flex items-start gap-3 mb-6 pb-6 border-b border-blue-100">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                <FiMail size={16} className="text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Email</p>
                <a href="mailto:hello@priyamboutique.com" className="text-sm text-gray-600 hover:text-blue-600 transition">
                  hello@priyamboutique.com
                </a>
              </div>
            </div>

            {/* Business Hours + Social — side by side like screenshot */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-3">Business Hours</p>
                <div className="space-y-1.5 text-sm text-gray-600">
                  <div className="flex justify-between gap-4">
                    <span>Mon – Sat</span>
                    <span className="font-medium">10 AM – 8 PM</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Sunday</span>
                    <span className="text-red-400 font-medium">Closed</span>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-3">Follow Us</p>
                <div className="flex gap-3">
                  <a
                    href="https://instagram.com/priyamboutique"
                    target="_blank"
                    rel="noreferrer"
                    className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition"
                  >
                    <FiInstagram size={17} />
                  </a>
                  <a
                    href="https://facebook.com/priyamboutique"
                    target="_blank"
                    rel="noreferrer"
                    className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition"
                  >
                    <FiFacebook size={17} />
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT — Google Map */}
          <div className="rounded-2xl overflow-hidden border border-blue-100 min-h-[320px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d497511.1942772!2d79.87890366250001!3d13.047525!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5265ea4f7d3361%3A0x6e61a70b6863d433!2sChennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1699000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '320px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Priyam Boutique Location"
            />
          </div>
        </div>

        {/* BOTTOM — Full width contact form */}
        <div className="bg-white rounded-2xl border border-blue-100 p-8">
          <h2 className="font-serif text-2xl font-bold text-blue-900 mb-6">Send us a Message</h2>

          {sent ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-4">✅</div>
              <p className="font-serif text-xl text-blue-900 mb-2">Message Received!</p>
              <p className="text-blue-400 text-sm">We'll get back to you within 24 hours.</p>
              <button
                onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }) }}
                className="mt-6 text-blue-600 text-sm underline underline-offset-4"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-blue-700 uppercase tracking-widest block mb-1.5">Name *</label>
                <input
                  name="name" value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blue-700 uppercase tracking-widest block mb-1.5">Email</label>
                <input
                  name="email" value={form.email} type="email"
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@email.com"
                  className="w-full border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blue-700 uppercase tracking-widest block mb-1.5">Phone</label>
                <input
                  name="phone" value={form.phone} type="tel"
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  placeholder="Your phone number"
                  className="w-full border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blue-700 uppercase tracking-widest block mb-1.5">Message *</label>
                <textarea
                  name="message" value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  rows={1} placeholder="How can we help you?"
                  className="w-full border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit" disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                >
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : 'Send Message →'
                  }
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
      <Footer />
    </div>
  )
}
