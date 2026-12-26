import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import Icon from './Icon'

function Navbar() {
  const { user, isAuthenticated, loading, logout } = useAuth()
  const { cartCount } = useCart()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q').trim()
    setOpen(false)
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">AddisMart</Link>
      <form className="search" role="search" onSubmit={handleSearch}>
        <Icon name="search" />
        <input name="q" type="search" placeholder="Search products" aria-label="Search products" />
      </form>
      <Link to="/cart" className="cart-link" aria-label="Cart">
        <Icon name="cart" />
        {isAuthenticated && cartCount > 0 && <span className="badge">{cartCount}</span>}
      </Link>
      <button className="menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </button>
      <nav className={open ? 'nav-links open' : 'nav-links'} onClick={() => setOpen(false)}>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        {!loading && (isAuthenticated ? (
          <>
            <NavLink to="/orders">My orders</NavLink>
            <NavLink to="/profile"><Icon name="user" />{user?.username || 'Profile'}</NavLink>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        ))}
      </nav>
    </header>
  )
}

export default Navbar
