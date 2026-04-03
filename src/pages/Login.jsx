import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser, clearError } from '../store/authSlice'
import './Login.css'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { loading, error, token } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token) {
      navigate('/home')
    }
  }, [token, navigate])

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!username || !password) {
      alert('Please fill all fields')
      return
    }

    dispatch(loginUser({ username, password }))
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login</h2>

        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : 'Login'}
          </button>
        </form>

        <p className="bottom-text">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>

        <p className="hint-text">
          (Try: username: <strong>emilys</strong>, password: <strong>emilyspass</strong>)
        </p>
      </div>
    </div>
  )
}

export default Login
