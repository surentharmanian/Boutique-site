// pages/wishlist.js
import Link from 'next/link'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import { FiTrash2, FiShoppingCart } from 'react-icons/fi'

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useCart()

  if (wishlist.length === 0) return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
        <div className="text-7xl mb-6">💙</div>
        <h2 className="text-2xl font-bold font-serif text-blue-900 mb-2">Your wishlist is empty</h2>
        <p className="text-blue-400 mb-6">Save products you love to buy them later!</p>
        <Link href="/shop" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-full transition btn-primary">
          Explore Shop
        </Link>
      </div>
      <Footer />
    </div>
  )

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold font-serif text-blue-900 mb-8">
          My Wishlist <span className="text-blue-400 text-xl font-normal">({wishlist.length} items)</span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.map(item => (
            <div key={item.id} className="bg-white rounded-2xl border border-blue-100 overflow-hidden">
              <Link href={`/shop/${item.id}`} className="block">
                <div className="img-zoom h-52 bg-blue-50">
                  {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-5xl text-blue-200">👗</div>
                  }
                </div>
              </Link>
              <div className="p-4">
                <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mb-1">{item.category}</p>
                <Link href={`/shop/${item.id}`}>
                  <h3 className="font-semibold text-blue-900 text-sm hover:text-blue-600 transition line-clamp-2 mb-1">{item.name}</h3>
                </Link>
                <p className="text-blue-600 font-bold text-lg mb-4">₹{item.price?.toLocaleString()}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      addToCart(item, 'M', 1)
                      toast.success('Added to cart!')
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-lg transition btn-primary"
                  >
                    <FiShoppingCart size={13} /> Add to Cart
                  </button>
                  <button
                    onClick={() => {
                      toggleWishlist(item)
                      toast('Removed from wishlist', { icon: '💔' })
                    }}
                    className="w-10 h-10 flex items-center justify-center border border-red-200 rounded-lg hover:bg-red-50 transition text-red-400 hover:text-red-600"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  )
}
