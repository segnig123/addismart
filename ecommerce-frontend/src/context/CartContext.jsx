import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react'

import api from '../services/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const EMPTY_CART = {
  items: [],
  total: 0,
}

// Extract useful error messages from Django
function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data === 'string') {
    return data
  }

  if (data && typeof data === 'object') {
    if (data.detail) {
      return data.detail
    }

    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(', ')
          : String(messages)

        return `${field}: ${message}`
      })
      .join(' ')
  }

  return error.message || 'Something went wrong.'
}

export function CartProvider({ children }) {
  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth()

  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')

  // Prevent simultaneous cart modifications
  const mutationLock = useRef(false)

  // 1. Retrieve cart from Django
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

  // Common function for cart modifications
  const runCartMutation = async (request) => {
    if (mutationLock.current) return

    mutationLock.current = true
    setUpdating(true)
    setError('')

    try {
      await request()

      // Retrieve the updated cart from Django
      await fetchCart({ silent: true })

    } catch (err) {
      setError(getErrorMessage(err))
      throw err

    } finally {
      mutationLock.current = false
      setUpdating(false)
    }
  }

  // 2. Add product to cart
  const addToCart = async (productId, quantity = 1) => {
    return runCartMutation(() =>
      api.post('/api/cart/items/', {
        product_id: productId,
        quantity,
      })
    )
  }

  // 3. Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    if (quantity < 1) return

    return runCartMutation(() =>
      api.patch(`/api/cart/items/${itemId}/`, {
        quantity,
      })
    )
  }

  // 4. Remove product from cart
  const removeFromCart = async (itemId) => {
    return runCartMutation(() =>
      api.delete(`/api/cart/items/${itemId}/`)
    )
  }

  // 5. Clear entire cart
  const clearCart = async () => {
    return runCartMutation(() =>
      api.delete('/api/cart/clear/')
    )
  }

  // Calculate total number of products
  const cartCount = cart.items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Share cart functionality with the application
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
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }

  return context
}