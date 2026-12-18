
import { useState } from 'react'
import './App.css'

function App() {
  const [page, setPage] = useState('login')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('VIEWER')
  const [editorCode, setEditorCode] = useState('')

  const [message, setMessage] = useState('')
  const [loggedInRole, setLoggedInRole] = useState('')
  const [profile, setProfile] = useState(null)

  const [records, setRecords] = useState([])
  const [recordsMessage, setRecordsMessage] = useState('')
  const [loadingRecords, setLoadingRecords] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()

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
        setMessage(data.message || 'Login failed.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)

      const profileResponse = await fetch('http://localhost:3000/profile', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${data.token}`
        }
      })

      const profileData = await profileResponse.json()

      if (!profileResponse.ok) {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
        setMessage(profileData.message || 'Unable to fetch profile.')
        return
      }

      setProfile(profileData)
      setLoggedInRole(profileData.role)
      setMessage('')
      setPage('dashboard')

    } catch (error) {
      setMessage('Unable to connect to the server.')
    }
  }

  async function handleRegister(e) {
    e.preventDefault()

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

      setName('')
      setEmail('')
      setPassword('')
      setRole('VIEWER')
      setEditorCode('')

      setMessage('Registration successful. Please log in.')
      setPage('login')

    } catch (error) {
      setMessage('Unable to connect to the server.')
    }
  }

  async function handleViewRecords() {
    setLoadingRecords(true)
    setRecordsMessage('')
    setRecords([])

    try {
      const token = localStorage.getItem('token')

      const response = await fetch('http://localhost:3000/records', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        setRecordsMessage(data.message || 'Unable to fetch records.')
        setLoadingRecords(false)
        return
      }

      setRecords(data)
      setPage('records')

    } catch (error) {
      setRecordsMessage('Unable to connect to the server.')
      setPage('records')
    }

    setLoadingRecords(false)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')

    setProfile(null)
    setLoggedInRole('')
    setRecords([])
    setEmail('')
    setPassword('')
    setMessage('')
    setRecordsMessage('')
    setPage('login')
  }

  if (page === 'dashboard') {
    return (
      <div className="dashboard-page">

        <div className="dashboard-header">
          <h2>RecordVault</h2>
          <button onClick={handleLogout}>Logout</button>
        </div>

        <div className="dashboard-content">

          <h1>
            {loggedInRole === 'EDITOR'
              ? 'Editor Dashboard'
              : 'Viewer Dashboard'}
          </h1>

          {profile && (
            <div className="dashboard-item">
              <h3>My Profile</h3>
              <p>Name: {profile.name}</p>
              <p>Email: {profile.email}</p>
              <p>Role: {profile.role}</p>
            </div>
          )}

          <div className="dashboard-grid">

            {loggedInRole === 'EDITOR' ? (
              <>
                <div className="dashboard-item">
                  <h3>Create Records</h3>
                  <p>Create new records in the system.</p>
                </div>

                <div
                  className="dashboard-item"
                  onClick={handleViewRecords}
                >
                  <h3>Manage Records</h3>
                  <p>View and update records created by you.</p>
                  {loadingRecords && <p>Loading records...</p>}
                </div>

                <div className="dashboard-item">
                  <h3>Assign Records</h3>
                  <p>Assign records to registered users.</p>
                </div>

                <div className="dashboard-item">
                  <h3>Version History</h3>
                  <p>View previous versions of records.</p>
                </div>
              </>
            ) : (
              <>
                <div
                  className="dashboard-item"
                  onClick={handleViewRecords}
                >
                  <h3>My Records</h3>
                  <p>View records assigned to you.</p>
                  {loadingRecords && <p>Loading records...</p>}
                </div>

                <div className="dashboard-item">
                  <h3>Version History</h3>
                  <p>View previous versions of your accessible records.</p>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    )
  }

  if (page === 'records') {
    return (
      <div className="dashboard-page">

        <div className="dashboard-header">
          <h2>RecordVault</h2>
          <button onClick={handleLogout}>Logout</button>
        </div>

        <div className="dashboard-content">

          <button onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>

          <h1>
            {loggedInRole === 'EDITOR' ? 'Manage Records' : 'My Records'}
          </h1>

          {recordsMessage && <p>{recordsMessage}</p>}

          {records.length === 0 && !recordsMessage && (
            <p>No records found.</p>
          )}

          <div className="dashboard-grid">
            {records.map((record) => (
              <div className="dashboard-item" key={record._id}>
                <h3>{record.name}</h3>
                <p>Department: {record.department}</p>
                <p>Record ID: {record._id}</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    )
  }

  if (page === 'register') {
    return (
      <div className="login-page">
        <div className="login-card">

          <h1>RecordVault</h1>
          <h2>Create Account</h2>

          <form onSubmit={handleRegister}>

            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="8"
              required
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="VIEWER">Viewer</option>
              <option value="EDITOR">Editor</option>
            </select>

            {role === 'EDITOR' && (
              <input
                type="password"
                placeholder="Editor Registration Code"
                value={editorCode}
                onChange={(e) => setEditorCode(e.target.value)}
                required
              />
            )}

            <button type="submit">Register</button>

          </form>

          {message && <p>{message}</p>}

          <p>
            Already have an account?
            <button
              className="text-button"
              onClick={() => {
                setMessage('')
                setPage('login')
              }}
            >
              Login
            </button>
          </p>

        </div>
      </div>
    )
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>RecordVault</h1>
        <h2>Login</h2>

        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>

        </form>

        {message && <p>{message}</p>}

        <p>
          Don't have an account?
          <button
            className="text-button"
            onClick={() => {
              setMessage('')
              setPage('register')
            }}
          >
            Register
          </button>
        </p>

      </div>
    </div>
  )
}

export default App
