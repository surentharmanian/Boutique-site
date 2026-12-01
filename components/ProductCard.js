// components/ProductCard.js
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import { FiHeart, FiShoppingCart } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'

export default function ProductCard({ product, index = 99 }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart()
  const wishlisted = isWishlisted(product.id)
  const isAboveFold = index < 4

  function handleAddToCart(e) {
    e.preventDefault()
    addToCart(product, 'M', 1)
    toast.success(`${product.name} added to cart!`)
  }

  function handleWishlist(e) {
    e.preventDefault()
    toggleWishlist(product)
    toast(wishlisted ? 'Removed from wishlist' : 'Added to wishlist!', {
      icon: wishlisted ? '💔' : '❤️',
    })
  }

  return (
    <Link href={`/shop/${product.id}`} className="block product-card group">
      <div className="bg-white rounded-2xl overflow-hidden border border-blue-100 hover:border-blue-300 transition-all">

        {/* Image area */}
        <div className="relative bg-blue-50 h-56 overflow-hidden">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 25vw"
              loading={isAboveFold ? 'eager' : 'lazy'}
              priority={isAboveFold}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-blue-200 text-5xl">
              👗
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow hover:scale-110 transition z-10 border border-blue-100"
          >
            {wishlisted
              ? <FaHeart size={13} className="text-red-500" />
              : <FiHeart size={13} className="text-blue-400" />
            }
          </button>

          {/* Stock badges */}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold z-10">
              Only {product.stock} left
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold z-10">
              Sold Out
            </span>
          )}

          {/* ── KC STYLE: "Add to Cart" slides up from bottom on hover ── */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-xs font-bold py-3 tracking-widest uppercase transition"
            >
              <FiShoppingCart size={13} />
              {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
            </button>
          </div>
        </div>

        {/* Product info */}
        <div className="p-4">
          <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mb-1">
            {product.category}
          </p>
          <h3 className="text-gray-800 font-semibold text-sm leading-snug line-clamp-2 mb-2">
            {product.name}
          </h3>
          <p className="text-blue-700 font-bold text-base">
            ₹{product.price?.toLocaleString()}
          </p>
        </div>
      </div>
    </Link>
  )
}