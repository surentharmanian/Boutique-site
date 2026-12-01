// pages/index.js
import Image from 'next/image'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { db } from '../lib/firebase'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'

const CATEGORIES = [
  { name: 'Sarees', emoji: '🥻', color: 'bg-pink-50 border-pink-200' },
  { name: 'Chudidhar', emoji: '👘', color: 'bg-purple-50 border-purple-200' },
  { name: 'Kurtis', emoji: '👗', color: 'bg-yellow-50 border-yellow-200' },
  { name: 'Dupattas', emoji: '🧣', color: 'bg-green-50 border-green-200' },
  // { name: 'Blouses', emoji: '👚', color: 'bg-blue-50 border-blue-200' },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      try {
        const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(8))
        const snap = await getDocs(q)
        setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />

      {/* ── HERO ── */}
      <section className="hero-section text-white py-20 px-4">
        <div className="hero-content max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 text-center md:text-left">
            <span className="inline-block bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider">
              New Season 2025
            </span>
            <h1 className="text-5xl md:text-6xl font-bold font-serif leading-tight mb-5">
              Elegance in<br />
              <span className="text-yellow-300">Every Thread</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed mb-8 max-w-lg">
              Discover our exclusive collection of sarees, Chudidhars &amp; boutique fashion — handpicked for the modern Indian woman.
            </p>
            <div className="flex gap-4 flex-wrap justify-center md:justify-start">
              <Link href="/shop"
  className="btn-primary-custom">
  Shop Now →
</Link>

<Link href="/contact"
  className="btn-outline-custom">
  Contact Us
</Link>
            </div>
          </div>
          {/* Stats */}
          <div className="flex md:flex-col gap-4">
            {[
              { num: '200+', label: 'Curated Styles' },
              { num: '5★', label: 'Customer Rated' },
              { num: 'COD', label: 'Available' },
            ].map(s => (
              <div key={s.label} className="glass-card px-6 py-4 text-center min-w-[110px] transition-all duration-300 hover:scale-105">
                <div className="text-2xl font-bold text-yellow-400 drop-shadow-md">{s.num}</div>
                <div className="text-white text-xs mt-1 font-medium drop-shadow-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOP BY CATEGORY — circular frames (KC style) ── */}
      <section className="bg-[#ff] py-14 px-4">
  <div className="max-w-7xl mx-auto text-center">

    {/* Top divider */}
    <div className="divider mb-4">
      <span></span>
      ✦
      <span></span>
    </div>

    <h2 className="text-3xl md:text-4xl font-serif text-[#3b2f2f] mb-2">
      Shop by Category
    </h2>

    <p className="text-sm text-[#7a6a58] mb-10">
      Explore our collections tailored for every style.
    </p>

    <div className="flex justify-center gap-8 md:gap-14 flex-wrap">
      {CATEGORIES.map(cat => (
        <Link
          key={cat.name}
          href={`/shop?category=${cat.name}`}
          className="flex flex-col items-center gap-3 group"
        >
          {/* Decorative circular frame */}
          <div className="category-ring">
            <div className="category-img">
              <img
                src={`/categories/${cat.name.toLowerCase()}.jpg`}
                alt={cat.name}
                width={200}
                height={200}
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>

          <p className="category-text">
            {cat.name}
          </p>
        </Link>
      ))}
    </div>

    {/* Bottom divider */}
    <div className="divider mt-12">
      <span></span>
      ✦
      <span></span>
    </div>

  </div>
</section>

      {/* ── NEW ARRIVALS ── */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <p className="text-xs text-blue-400 font-semibold uppercase tracking-widest mb-1">
              Fresh Collection
            </p>
            <h2 className="text-3xl font-bold font-serif text-blue-900">New Arrivals</h2>
          </div>
          <Link href="/shop" className="text-blue-600 hover:text-blue-800 text-sm font-semibold transition">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-blue-100" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">👗</div>
            <p className="text-blue-400 text-lg mb-2">No products yet</p>
            <p className="text-blue-300 text-sm mb-6">Add products from the admin panel</p>
            <Link href="/admin/login" className="text-blue-600 underline text-sm">Go to Admin Panel</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}

        {products.length > 0 && (
          <div className="text-center mt-10">
            <Link href="/shop"
              className="inline-block border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold px-8 py-3 rounded-full transition">
              View All Collection
            </Link>
          </div>
        )}
      </section>

      {/* ── STORY SECTION (KC style dark section) ── */}
      <section className="bg-blue-900 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs text-yellow-400 tracking-[0.3em] uppercase font-medium mb-3">
            Our Story
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-6">
            Crafted with Passion,<br />Delivered with Care
          </h2>
          <p className="text-blue-200 text-base leading-relaxed mb-4">
            Priyam Boutique was born from a deep love for Indian textile traditions. We handpick every saree, Chudidhar and kurta to ensure our customers get authentic, high-quality ethnic wear at honest prices.
          </p>
          <p className="text-blue-300 text-base leading-relaxed mb-8">
            From rich Kanjivaram silks to breezy cotton kurtis, our collection celebrates the beauty and diversity of Indian fashion — one beautiful outfit at a time.
          </p>
          <Link href="/shop"
            className="inline-block bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-8 py-3 rounded-full transition shadow-lg">
            Explore Our Collection →
          </Link>
        </div>
      </section>

      {/* ── FEATURES STRIP ── */}
      <section className="bg-blue-700 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: '🚚', title: 'Free Shipping', sub: 'On orders above ₹999' },
            { icon: '💳', title: 'UPI & Razorpay', sub: 'Secure online payments' },
            { icon: '📦', title: 'COD Available', sub: 'Pay when delivered' },
            { icon: '↩️', title: 'Easy Returns', sub: '7-day return policy' },
          ].map(f => (
            <div key={f.title}>
              <div className="text-3xl mb-2">{f.icon}</div>
              <div className="font-semibold text-sm">{f.title}</div>
              <div className="text-blue-200 text-xs mt-0.5">{f.sub}</div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}