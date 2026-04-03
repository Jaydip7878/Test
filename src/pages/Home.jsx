import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { logout } from '../store/authSlice'
import './Home.css'

function Home() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div className="home-page">
      <div className="navbar">
        <h3>My App</h3>
        <div className="navbar-right">
          <Link to="/products" className="btn-nav">Products</Link>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>

      <div className="home-content">
        <div className="home-card">
          <h2>Welcome back! 👋</h2>
          <p className="sub-text">You are successfully logged in.</p>

          <div className="user-info">
            <h4>Your Profile</h4>
            <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Username:</strong> {user?.username}</p>
            <p><strong>Role:</strong> {user?.role || 'user'}</p>
          </div>

          <div className="token-box">
            <p className="token-label"><strong>JWT Token (stored in localStorage):</strong></p>
            <p className="token-value">
              {user?.accessToken ? user.accessToken.substring(0, 60) + '...' : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
