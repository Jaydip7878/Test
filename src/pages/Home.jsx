import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { logout } from '../store/authSlice'

function Home() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h3 style={{ margin: 0, color: '#fff' }}>My App</h3>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link to="/products" style={styles.navBtn}>Products</Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={styles.welcome}>Welcome back! 👋</h2>
          <p style={styles.subText}>You are successfully logged in.</p>

          <div style={styles.userInfo}>
            <h4 style={{ marginBottom: '12px', color: '#333' }}>Your Profile</h4>
            <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Username:</strong> {user?.username}</p>
            <p><strong>Role:</strong> {user?.role || 'user'}</p>
          </div>

          <div style={styles.tokenBox}>
            <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
              <strong>JWT Token (stored in localStorage):</strong>
            </p>
            <p style={styles.tokenText}>
              {user?.accessToken ? user.accessToken.substring(0, 60) + '...' : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
  },
  navbar: {
    backgroundColor: '#4f46e5',
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navBtn: {
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.4)',
    padding: '7px 14px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    textDecoration: 'none',
  },
  logoutBtn: {
    backgroundColor: '#fff',
    color: '#4f46e5',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  content: {
    display: 'flex',
    justifyContent: 'center',
    padding: '40px 20px',
  },
  card: {
    backgroundColor: '#fff',
    padding: '32px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '500px',
  },
  welcome: {
    color: '#333',
    marginBottom: '8px',
  },
  subText: {
    color: '#6b7280',
    marginBottom: '24px',
  },
  userInfo: {
    backgroundColor: '#f9fafb',
    padding: '16px',
    borderRadius: '6px',
    marginBottom: '16px',
    lineHeight: '1.8',
  },
  tokenBox: {
    backgroundColor: '#f3f4f6',
    padding: '12px',
    borderRadius: '6px',
    wordBreak: 'break-all',
  },
  tokenText: {
    margin: '6px 0 0',
    fontSize: '11px',
    color: '#374151',
    fontFamily: 'monospace',
  },
}

export default Home
