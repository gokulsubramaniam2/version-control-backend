
import { useState } from 'react'
import './App.css'

function App() {
  const [page, setPage] = useState('login')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const [name, setName] = useState('')
  const [role, setRole] = useState('VIEWER')
  const [editorCode, setEditorCode] = useState('')

  const [loggedInRole, setLoggedInRole] = useState('')

  async function handleLogin(event) {
    event.preventDefault()

    if (!email || !password) {
      setMessage('Please enter your email and password.')
      return
    }

    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Invalid email or password.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)

      setLoggedInRole(data.role)
      setMessage('')
      setPage('dashboard')
    } catch (error) {
      setMessage('Unable to connect to the server.')
    }
  }

  async function handleRegister(event) {
    event.preventDefault()

    if (!name || !email || !password) {
      setMessage('Please fill in all required fields.')
      return
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    try {
      const response = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          editorCode: role === 'EDITOR' ? editorCode : undefined
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Registration failed.')
        return
      }

      setMessage('Registration successful! Please sign in.')

      setPage('login')
      setPassword('')
      setEditorCode('')
      setName('')
    } catch (error) {
      setMessage('Unable to connect to the server.')
    }
  }

  function openPage(selectedPage) {
    setPage(selectedPage)
    setMessage('')
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')

    setLoggedInRole('')
    setEmail('')
    setPassword('')
    setMessage('')
    setPage('login')
  }

  if (page === 'dashboard') {
    return (
      <div className="dashboard-page">
        <header className="dashboard-header">
          <h1>RecordVault</h1>
          <button onClick={handleLogout}>Logout</button>
        </header>

        <main className="dashboard-content">
          <h2>
            {loggedInRole === 'EDITOR'
              ? 'Editor Dashboard'
              : 'Viewer Dashboard'}
          </h2>

          <p>
            Welcome to RecordVault. You are signed in as a{' '}
            {loggedInRole}.
          </p>

          {loggedInRole === 'EDITOR' ? (
            <div className="dashboard-grid">
              <div className="dashboard-item">
                <h3>Create Records</h3>
                <p>Create new records in the system.</p>
              </div>

              <div className="dashboard-item">
                <h3>Manage Records</h3>
                <p>View and edit records you created.</p>
              </div>

              <div className="dashboard-item">
                <h3>Assign Records</h3>
                <p>Assign records to registered users.</p>
              </div>

              <div className="dashboard-item">
                <h3>Version History</h3>
                <p>View previous versions of records.</p>
              </div>
            </div>
          ) : (
            <div className="dashboard-grid">
              <div className="dashboard-item">
                <h3>My Records</h3>
                <p>View records assigned to you.</p>
              </div>

              <div className="dashboard-item">
                <h3>Version History</h3>
                <p>View previous versions of accessible records.</p>
              </div>

              <div className="dashboard-item">
                <h3>My Profile</h3>
                <p>View your account information.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="brand">
          <div className="brand-icon">RV</div>
          <h1>RecordVault</h1>
        </div>

        {page === 'login' ? (
          <>
            <h2>Welcome back</h2>
            <p className="subtitle">Sign in to manage your records.</p>

            <form onSubmit={handleLogin}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />

              <button type="submit">Sign in</button>
            </form>

            {message && <p className="message">{message}</p>}

            <p className="register-text">
              Don't have an account?{' '}
              <button
                type="button"
                className="text-button"
                onClick={() => openPage('register')}
              >
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <h2>Create your account</h2>
            <p className="subtitle">Register to access RecordVault.</p>

            <form onSubmit={handleRegister}>
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />

              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />

              <label htmlFor="role">Select role</label>
              <select
                id="role"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value)
                  setEditorCode('')
                  setMessage('')
                }}
              >
                <option value="VIEWER">VIEWER</option>
                <option value="EDITOR">EDITOR</option>
              </select>

              {role === 'EDITOR' && (
                <>
                  <label htmlFor="editorCode">
                    Editor registration code
                  </label>
                  <input
                    id="editorCode"
                    type="password"
                    placeholder="Enter editor code"
                    value={editorCode}
                    onChange={(event) => setEditorCode(event.target.value)}
                    required
                  />
                </>
              )}

              <button type="submit">Create account</button>
            </form>

            {message && <p className="message">{message}</p>}

            <p className="register-text">
              Already have an account?{' '}
              <button
                type="button"
                className="text-button"
                onClick={() => openPage('login')}
              >
                Sign in
              </button>
            </p>
          </>
        )}

        <p className="footer-text">
          Version-Controlled Record Management System
        </p>

      </div>
    </div>
  )
}

export default App
