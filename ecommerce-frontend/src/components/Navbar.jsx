import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

import './Navbar.css'

function Navbar() {
  const { user, isAuthenticated, loading, logout } = useAuth()
  const { cartCount } = useCart()

  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="navbar">

      <Link to="/" className="navbar-logo">
        AddisMart | Ethiopian Online Shopping
      </Link>

      <div className="navbar-links">

        <Link to="/">Home</Link>

        <Link to="/products">Products</Link>

        <Link to="/cart" className="cart-nav-link">
          Cart

          {isAuthenticated && cartCount > 0 && (
            <span className="cart-badge">
              {cartCount}
            </span>
          )}
        </Link>

        {!loading && (
          isAuthenticated ? (
            <>
              <Link to="/profile" className="profile-link">
                {user?.username || 'Profile'}
              </Link>

              <button
                onClick={handleLogout}
                className="logout-button"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register">Register</Link>
            </>
          )
        )}

      </div>

    </nav>
  )
}

export default Navbar