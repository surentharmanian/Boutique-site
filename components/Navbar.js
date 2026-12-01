// components/Navbar.js
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { useCart } from '../context/CartContext'
import { db } from '../lib/firebase'
import { collection, getDocs } from 'firebase/firestore'
import { FiShoppingCart, FiHeart, FiSearch, FiMenu, FiX, FiChevronDown } from 'react-icons/fi'

const CATEGORIES = ['Sarees', 'Chudidhar', 'Kurtis', 'Dupattas', 'Blouses']

const ANNOUNCEMENTS = [
  '🚚 Free Shipping on Orders Above ₹999',
  '📦 COD Available Across India',
  '💬 WhatsApp: +91 0461-00000',
  '↩️ Easy 7-Day Returns',
  '✨ New Arrivals Every Week',
  '🔒 100% Secure Payments',
]

export default function Navbar() {
  const { cartCount, wishlist } = useCart()
  const wishlistCount = wishlist.length
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [allProducts, setAllProducts] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [showShopMenu, setShowShopMenu] = useState(false)

  const searchRef = useRef(null)
  const dropdownRef = useRef(null)
  const shopMenuRef = useRef(null)

  // Fetch all products for search suggestions
  useEffect(() => {
    async function fetchProducts() {
      try {
        const snap = await getDocs(collection(db, 'products'))
        setAllProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (e) { console.error(e) }
    }
    fetchProducts()
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false)
        setActiveIndex(-1)
      }
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target)) {
        setShowShopMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Close on route change
  useEffect(() => {
    setShowDropdown(false)
    setShowShopMenu(false)
    setSearch('')
    setMobileOpen(false)
    setActiveIndex(-1)
  }, [router.asPath])

  function handleSearchChange(e) {
    const val = e.target.value
    setSearch(val)
    setActiveIndex(-1)
    if (!val.trim()) { setSuggestions([]); setShowDropdown(false); return }
    const term = val.toLowerCase()
    const matched = allProducts
      .filter(p => p.name?.toLowerCase().includes(term) || p.category?.toLowerCase().includes(term))
      .sort((a, b) => {
        const aS = a.name?.toLowerCase().startsWith(term)
        const bS = b.name?.toLowerCase().startsWith(term)
        if (aS && !bS) return -1
        if (!aS && bS) return 1
        return a.name?.localeCompare(b.name)
      })
      .slice(0, 8)
    setSuggestions(matched)
    setShowDropdown(matched.length > 0)
  }

  function handleSuggestionClick(product) {
    setShowDropdown(false)
    setSearch('')
    router.push(`/shop/${product.id}`)
  }

  function handleKeyDown(e) {
    if (!showDropdown) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, -1)) }
    else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) handleSuggestionClick(suggestions[activeIndex])
      else if (search.trim()) { setShowDropdown(false); router.push(`/shop?search=${encodeURIComponent(search.trim())}`) }
    } else if (e.key === 'Escape') { setShowDropdown(false) }
  }

  function highlightMatch(text, term) {
    if (!term) return text
    const idx = text.toLowerCase().indexOf(term.toLowerCase())
    if (idx === -1) return text
    return (
      <>
        {text.slice(0, idx)}
        <span className="font-bold text-blue-900">{text.slice(idx, idx + term.length)}</span>
        {text.slice(idx + term.length)}
      </>
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (activeIndex >= 0 && suggestions[activeIndex]) { handleSuggestionClick(suggestions[activeIndex]); return }
    if (search.trim()) { setShowDropdown(false); router.push(`/shop?search=${encodeURIComponent(search.trim())}`) }
  }

  return (
    <>
      {/* ── ANNOUNCEMENT BAR ── */}
      <div className="bg-blue-900 text-blue-100 text-xs py-2 overflow-hidden">
        <div style={{
          display: 'flex',
          whiteSpace: 'nowrap',
          animation: 'marquee 30s linear infinite',
        }}>
          {/* Duplicate for seamless loop */}
          {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((msg, i) => (
            <span key={i} className="mx-10">{msg}</span>
          ))}
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </div>

      {/* ── MAIN NAVBAR ── */}
      <nav className="bg-blue-700 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
  <img
    src="/logo.png"   // put your logo in /public/logo.png
    alt="Priyam Boutique"
    className="w-12 h-12 object-contain"
  />
  <span className="text-2xl font-bold font-serif tracking-wide text-white">
    Priyam Boutique
  </span>
</Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-blue-100 hover:text-white text-sm font-medium transition">
              Home
            </Link>

            {/* Shop with dropdown */}
            <div className="relative" ref={shopMenuRef}>
              <button
                onClick={() => setShowShopMenu(s => !s)}
                className="flex items-center gap-1 text-blue-100 hover:text-white text-sm font-medium transition"
              >
                Shop
                <FiChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${showShopMenu ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Dropdown menu */}
              {showShopMenu && (
                <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-2xl border border-blue-100 overflow-hidden z-50 w-44">
                  <Link href="/shop"
                    className="block px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 border-b border-blue-100 transition">
                    All Products
                  </Link>
                  {CATEGORIES.map(cat => (
                    <Link key={cat} href={`/shop?category=${cat}`}
                      className="block px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50 hover:text-blue-800 transition">
                      {cat}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/contact" className="text-blue-100 hover:text-white text-sm font-medium transition">
              Contact
            </Link>
          </div>

          {/* Search Bar with Suggestions */}
          <div className="hidden md:block relative" ref={searchRef}>
            <form onSubmit={handleSubmit} className="flex items-center bg-blue-800 rounded-full px-4 py-1.5 gap-2">
              <FiSearch size={15} className="text-blue-300 flex-shrink-0" />
              <input
                value={search}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                placeholder="Search products..."
                className="bg-transparent text-sm text-white placeholder-blue-300 outline-none w-44"
                autoComplete="off"
              />
              {search && (
                <button type="button" onClick={() => { setSearch(''); setSuggestions([]); setShowDropdown(false) }}
                  className="text-blue-300 hover:text-white text-xl leading-none">×</button>
              )}
            </form>

            {/* Amazon-style suggestions dropdown */}
            {showDropdown && (
              <div ref={dropdownRef}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-blue-100 overflow-hidden z-50"
                style={{ minWidth: '320px' }}>
                <div className="px-4 py-2 bg-blue-50 border-b border-blue-100">
                  <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider">
                    {suggestions.length} suggestion{suggestions.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <ul>
                  {suggestions.map((product, index) => (
                    <li key={product.id}>
                      <button type="button" onClick={() => handleSuggestionClick(product)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${activeIndex === index ? 'bg-blue-50' : 'hover:bg-blue-50'}`}>
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex-shrink-0 overflow-hidden border border-blue-100">
                          {product.imageUrl
                            ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-lg">👗</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-700 truncate">{highlightMatch(product.name, search)}</p>
                          <p className="text-xs text-blue-400 mt-0.5">{product.category}</p>
                        </div>
                        <p className="text-sm font-bold text-blue-600 flex-shrink-0">
                          ₹{Number(product.price).toLocaleString()}
                        </p>
                      </button>
                      {index < suggestions.length - 1 && <div className="mx-4 border-b border-blue-50" />}
                    </li>
                  ))}
                </ul>
                <button type="button"
                  onClick={() => { setShowDropdown(false); router.push(`/shop?search=${encodeURIComponent(search.trim())}`) }}
                  className="w-full px-4 py-3 text-sm text-blue-600 hover:bg-blue-50 transition text-center font-semibold border-t border-blue-100">
                  View all results for "{search}" →
                </button>
              </div>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <Link href="/wishlist" className="relative text-blue-100 hover:text-white transition">
              <FiHeart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            <Link href="/cart" className="relative text-blue-100 hover:text-white transition">
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-400 text-blue-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-blue-800 px-4 pb-4 flex flex-col gap-3">
            <Link href="/" className="text-blue-100 py-2 border-b border-blue-700 text-sm">Home</Link>
            <Link href="/shop" className="text-blue-100 py-2 border-b border-blue-700 text-sm font-semibold">All Products</Link>
            {CATEGORIES.map(cat => (
              <Link key={cat} href={`/shop?category=${cat}`}
                className="text-blue-200 py-1.5 border-b border-blue-700 text-sm pl-3">
                {cat}
              </Link>
            ))}
            <Link href="/contact" className="text-blue-100 py-2 border-b border-blue-700 text-sm">Contact</Link>

            <div className="flex gap-4 py-2">
              <Link href="/wishlist" className="flex items-center gap-1 text-blue-100 text-sm">
                <FiHeart size={16} /> Wishlist
                {wishlistCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full ml-1">{wishlistCount}</span>}
              </Link>
              <Link href="/cart" className="flex items-center gap-1 text-blue-100 text-sm">
                <FiShoppingCart size={16} /> Cart
                {cartCount > 0 && <span className="bg-yellow-400 text-blue-900 text-xs font-bold px-1.5 py-0.5 rounded-full ml-1">{cartCount}</span>}
              </Link>
            </div>

            {/* Mobile search */}
            <form onSubmit={handleSubmit} className="flex items-center bg-blue-900 rounded-full px-4 py-2 gap-2">
              <FiSearch size={14} className="text-blue-300" />
              <input value={search} onChange={handleSearchChange} onKeyDown={handleKeyDown}
                placeholder="Search products..."
                className="bg-transparent text-sm text-white placeholder-blue-300 outline-none flex-1"
                autoComplete="off" />
              {search && <button type="button" onClick={() => { setSearch(''); setSuggestions([]) }} className="text-blue-300 hover:text-white text-xl">×</button>}
            </form>

            {/* Mobile suggestions */}
            {showDropdown && suggestions.length > 0 && (
              <div className="bg-white rounded-xl border border-blue-100 overflow-hidden">
                {suggestions.map((product) => (
                  <button key={product.id} type="button"
                    onClick={() => { handleSuggestionClick(product); setMobileOpen(false) }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition border-b border-blue-50 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex-shrink-0 overflow-hidden">
                      {product.imageUrl
                        ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-sm">👗</div>}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm text-gray-700 truncate">{product.name}</p>
                      <p className="text-xs text-blue-400">{product.category}</p>
                    </div>
                    <p className="text-xs font-bold text-blue-600">₹{Number(product.price).toLocaleString()}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  )
}