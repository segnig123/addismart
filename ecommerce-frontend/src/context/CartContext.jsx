import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

import api from '../services/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const EMPTY_CART = {
  items: [],
  total: 0,
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data === 'string') {
    return data
  }

  if (data && typeof data === 'object') {
    return Object.values(data).flat().join(' ')
  }

  return error.message || 'Something went wrong.'
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth()

  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')

  // Retrieve cart from Django
  const fetchCart = useCallback(async ({ silent = false } = {}) => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART)
      return
    }

    if (!silent) {
      setLoading(true)
    }

    try {
      const response = await api.get('/api/cart/')

      setCart(response.data)
      setError('')

      return response.data

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }, [isAuthenticated])

  // Load cart when authentication is ready
  useEffect(() => {
    if (authLoading) return

    if (isAuthenticated) {
      fetchCart().catch((err) => {
        console.error('Failed to load cart:', err)
      })
    } else {
      setCart(EMPTY_CART)
      setError('')
      setLoading(false)
    }
  }, [authLoading, isAuthenticated, fetchCart])

  // Add product to cart
  const addToCart = async (productId, quantity = 1) => {
    setUpdating(true)
    setError('')

    try {
      await api.post('/api/cart/items/', {
        product_id: productId,
        quantity,
      })

      await fetchCart({ silent: true })

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      setUpdating(false)
    }
  }

  // Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    if (quantity < 1) return

    setUpdating(true)
    setError('')

    try {
      await api.patch(`/api/cart/items/${itemId}/`, {
        quantity,
      })

      await fetchCart({ silent: true })

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      setUpdating(false)
    }
  }

  // Remove product from cart
  const removeFromCart = async (itemId) => {
    setUpdating(true)
    setError('')

    try {
      await api.delete(`/api/cart/items/${itemId}/`)

      await fetchCart({ silent: true })

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      setUpdating(false)
    }
  }

  // Clear entire cart
  const clearCart = async () => {
    setUpdating(true)
    setError('')

    try {
      await api.delete('/api/cart/clear/')

      setCart(EMPTY_CART)

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      setUpdating(false)
    }
  }

  // Calculate total number of products
  const cartCount = cart.items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const value = {
    cart,
    loading,
    updating,
    error,
    cartCount,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

// Custom hook
export function useCart() {
  return useContext(CartContext)
}