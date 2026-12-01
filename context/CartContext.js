// context/CartContext.js
import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [storageLoaded, setStorageLoaded] = useState(false)

  // Load cart from localStorage on first load
  useEffect(() => {
    function readArray(key) {
      try {
        const saved = localStorage.getItem(key)
        if (!saved) return []

        const parsed = JSON.parse(saved)
        if (!Array.isArray(parsed)) throw new Error(`Stored value for ${key} is not an array`)
        return parsed
      } catch (error) {
        console.error(`Unable to load ${key} from localStorage:`, error)
        return []
      }
    }

    setCart(readArray('priyam_cart'))
    setWishlist(readArray('priyam_wishlist'))
    setStorageLoaded(true)
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!storageLoaded) return
    try {
      localStorage.setItem('priyam_cart', JSON.stringify(cart))
    } catch (error) {
      console.error('Unable to save cart to localStorage:', error)
    }
  }, [cart, storageLoaded])

  useEffect(() => {
    if (!storageLoaded) return
    try {
      localStorage.setItem('priyam_wishlist', JSON.stringify(wishlist))
    } catch (error) {
      console.error('Unable to save wishlist to localStorage:', error)
    }
  }, [wishlist, storageLoaded])

  function addToCart(product, size = 'M', quantity = 1) {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id && i.size === size)
      if (existing) {
        return prev.map(i =>
          i.id === product.id && i.size === size
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      }
      return [...prev, { ...product, size, quantity }]
    })
  }

  function removeFromCart(id, size) {
    setCart(prev => prev.filter(i => !(i.id === id && i.size === size)))
  }

  function updateQuantity(id, size, quantity) {
    if (quantity < 1) return removeFromCart(id, size)
    setCart(prev =>
      prev.map(i => i.id === id && i.size === size ? { ...i, quantity } : i)
    )
  }

  function clearCart() {
    setCart([])
  }

  function toggleWishlist(product) {
    setWishlist(prev => {
      const exists = prev.find(i => i.id === product.id)
      if (exists) return prev.filter(i => i.id !== product.id)
      return [...prev, product]
    })
  }

  function isWishlisted(id) {
    return wishlist.some(i => i.id === id)
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0)
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{
      cart, wishlist, cartCount, cartTotal,
      addToCart, removeFromCart, updateQuantity,
      clearCart, toggleWishlist, isWishlisted
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
