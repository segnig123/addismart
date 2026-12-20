import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import './Profile.css'

function Profile() {
  const { user } = useAuth()

  return (
    <main className="profile-page">

      <div className="profile-card">

        <h1>My Profile</h1>

        <p className="profile-subtitle">
          Manage your account information.
        </p>

        <div className="profile-info">

          <div className="profile-field">
            <label>Username</label>
            <p>{user?.username || 'Not available'}</p>
          </div>

          <div className="profile-field">
            <label>Email</label>
            <p>{user?.email || 'Not available'}</p>
          </div>

        </div>

        <Link to="/products" className="profile-button">
          Continue Shopping
        </Link>

      </div>

    </main>
  )
}

export default Profile