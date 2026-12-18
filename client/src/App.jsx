import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import ProfileRequests from './ProfileRequests'


const API_URL = 'http://localhost:3000'

function App() {
  const [page, setPage] = useState('login')
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('VIEWER')
  const [editorCode, setEditorCode] = useState('')

  const [profile, setProfile] = useState(null)
  const [records, setRecords] = useState([])
  const [users, setUsers] = useState([])
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [versions, setVersions] = useState([])

  const [formName, setFormName] = useState('')
  const [formDepartment, setFormDepartment] = useState('')
  const [formAssignedTo, setFormAssignedTo] = useState('')
  const [editingRecordId, setEditingRecordId] = useState('')

  const [message, setMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('token')
  const currentRole = profile?.role || localStorage.getItem('role') || ''
  const isEditor = currentRole === 'EDITOR'

  const request = useCallback(async (path, options = {}) => {
    const currentToken = localStorage.getItem('token')
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
        ...(options.headers || {})
      }
    })

    const data = await response.json().catch(() => ({}))

    if (response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      setProfile(null)
      setRecords([])
      setUsers([])
      setPage('login')
      throw new Error(data.message || 'Your session expired. Please log in again.')
    }

    if (!response.ok) {
      throw new Error(data.message || 'The request could not be completed.')
    }

    return data
  }, [])

  const loadRecords = useCallback(async () => {
    const data = await request('/records')
    setRecords(Array.isArray(data) ? data : [])
  }, [request])

  const loadUsers = useCallback(async () => {
    if (!isEditor) return
    const data = await request('/users')
    setUsers(Array.isArray(data) ? data : [])
  }, [isEditor, request])

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    setMessage('')
    try {
      await loadRecords()
      if (localStorage.getItem('role') === 'EDITOR') {
        await loadUsers()
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }, [loadRecords, loadUsers])

  const restoreSession = useCallback(async () => {
    const savedToken = localStorage.getItem('token')
    if (!savedToken) return

    setLoading(true)
    try {
      const user = await request('/profile')
      setProfile(user)
      localStorage.setItem('role', user.role)
      setPage('dashboard')
      const recordData = await request('/records')
      setRecords(Array.isArray(recordData) ? recordData : [])
      if (user.role === 'EDITOR') {
        const userData = await request('/users')
        setUsers(Array.isArray(userData) ? userData : [])
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }, [request])

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  async function handleLogin(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setSuccessMessage('')

    try {
      const data = await request('/login', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({ email, password })
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)

      const user = await request('/profile')
      setProfile(user)
      setPage('dashboard')
      setEmail('')
      setPassword('')
      await loadRecords()
      if (user.role === 'EDITOR') await loadUsers()
    } catch (error) {
      setMessage(error.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setSuccessMessage('')

    try {
      await request('/register', {
        method: 'POST',
        headers: {},
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          ...(role === 'EDITOR' ? { editorCode } : {})
        })
      })
      setName('')
      setEmail('')
      setPassword('')
      setRole('VIEWER')
      setEditorCode('')
      setAuthMode('login')
      setMessage('')
      setSuccessMessage('Registration successful. Please log in.')
    } catch (error) {
      setMessage(error.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    setProfile(null)
    setRecords([])
    setUsers([])
    setSelectedRecord(null)
    setVersions([])
    setMessage('')
    setSuccessMessage('')
    setAuthMode('login')
    setPage('login')
  }

  function openCreateForm() {
    setEditingRecordId('')
    setFormName('')
    setFormDepartment('')
    setFormAssignedTo('')
    setMessage('')
    setSuccessMessage('')
    setPage('create')
  }

  function openEditForm(record) {
    setEditingRecordId(record._id)
    setFormName(record.name || '')
    setFormDepartment(record.department || '')
    setFormAssignedTo('')
    setMessage('')
    setSuccessMessage('')
    setPage('edit')
  }

  async function submitRecord(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setSuccessMessage('')

    try {
      if (page === 'edit') {
        await request(`/records/${editingRecordId}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: formName,
            department: formDepartment
          })
        })
        setSuccessMessage('Record updated. A new version has been saved.')
      } else {
        await request('/records', {
          method: 'POST',
          body: JSON.stringify({
            name: formName,
            department: formDepartment,
            assignedTo: formAssignedTo
          })
        })
        setSuccessMessage('Record created and assigned. Version 1 has been saved.')
      }

      await loadRecords()
      setPage('records')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function openHistory(record) {
    setSelectedRecord(record)
    setVersions([])
    setMessage('')
    setSuccessMessage('')
    setLoading(true)
    setPage('history')

    try {
      const data = await request(`/records/${record._id}/versions`)
      setVersions(Array.isArray(data) ? data : [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function getUserName(userId) {
    if (!userId) return 'Not available'
    const id = typeof userId === 'object' ? userId._id : userId
    const user = users.find((item) => item._id === id)
    return user ? `${user.name} (${user.email})` : String(id)
  }

  function isRecordCreator(record) {
    const creatorId = typeof record.createdBy === 'object'
      ? record.createdBy?._id
      : record.createdBy
    return Boolean(profile?._id && creatorId === profile._id)
  }

  const viewerUsers = useMemo(
    () => users.filter((user) => user.role === 'VIEWER'),
    [users]
  )

  function goToRecords() {
    setMessage('')
    setSuccessMessage('')
    setPage('records')
  }

  if (loading && page === 'login' && token) {
    return <div className="loading-screen">Restoring your RecordVault session...</div>
  }

  if (page === 'login' || page === 'register') {
    const registering = authMode === 'register' || page === 'register'

    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="brand-mark">RV</div>
          <p className="eyebrow">VERSION-CONTROLLED RECORD MANAGEMENT</p>
          <h1>RecordVault</h1>
          <p className="auth-subtitle">
            {registering ? 'Create your account' : 'Welcome back'}
          </p>

          <form onSubmit={registering ? handleRegister : handleLogin} className="auth-form">
            {registering && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder={registering ? 'At least 8 characters' : 'Enter your password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={registering ? 8 : undefined}
                required
              />
            </label>

            {registering && (
              <>
                <label>
                  Account role
                  <select value={role} onChange={(event) => setRole(event.target.value)}>
                    <option value="VIEWER">Viewer</option>
                    <option value="EDITOR">Editor</option>
                  </select>
                </label>

                {role === 'EDITOR' && (
                  <label>
                    Editor registration code
                    <input
                      type="password"
                      placeholder="Enter editor code"
                      value={editorCode}
                      onChange={(event) => setEditorCode(event.target.value)}
                      required
                    />
                  </label>
                )}
              </>
            )}

            {message && <p className="message error">{message}</p>}
            {successMessage && <p className="message success">{successMessage}</p>}

            <button className="primary-button full-width" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : registering ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            {registering ? 'Already have an account?' : "Don't have an account?"}
            <button
              className="link-button"
              type="button"
              onClick={() => {
                setMessage('')
                setSuccessMessage('')
                setAuthMode(registering ? 'login' : 'register')
                setPage(registering ? 'login' : 'register')
              }}
            >
              {registering ? 'Sign in' : 'Register'}
            </button>
          </p>
        </section>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">RV</div>
          <div>
            <strong>RecordVault</strong>
            <span>Record management</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <button
          className={`nav-link ${page === 'dashboard' ? 'active' : ''}`}
          onClick={() => {
            setMessage('')
            setPage('dashboard')
          }}
        >
          <span className="nav-icon">▦</span> Dashboard
        </button>
        <button
          className={`nav-link ${page === 'records' ? 'active' : ''}`}
          onClick={goToRecords}
        >
          <span className="nav-icon">▤</span> {isEditor ? 'Manage records' : 'My records'}
        </button>
        {isEditor && (
          <button className={`nav-link ${page === 'create' ? 'active' : ''}`} onClick={openCreateForm}>
            <span className="nav-icon">＋</span> Create record
          </button>
        )}

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">{profile?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            <div className="user-mini-info">
              <strong>{profile?.name || 'User'}</strong>
              <span>{currentRole}</span>
            </div>
          </div>
          <button className="logout-button" onClick={logout}>Sign out</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-kicker">WORKSPACE</span>
            <strong>{page === 'dashboard' ? 'Overview' : page === 'records' ? 'Records' : page === 'history' ? 'Version history' : page === 'edit' ? 'Edit record' : 'Create record'}</strong>
          </div>
          <div className="topbar-user">
            <span className="role-pill">{currentRole}</span>
            <span>{profile?.email}</span>
          </div>
        </header>

        <div className="content-area">
          {message && <div className="message error page-message">{message}</div>}
          {successMessage && <div className="message success page-message">{successMessage}</div>}

          {page === 'dashboard' && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">YOUR WORKSPACE</p>
                  <h1>{isEditor ? 'Editor dashboard' : 'Viewer dashboard'}</h1>
                  <p className="muted">Welcome, {profile?.name}. Here is your record workspace.</p>
                </div>
                {isEditor && (
                  <button className="primary-button" onClick={openCreateForm}>＋ Create record</button>
                )}
              </section>

              <section className="stat-grid">
                <div className="stat-card">
                  <span className="stat-label">Accessible records</span>
                  <strong>{records.length}</strong>
                  <span className="stat-note">Records available to your account</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Account role</span>
                  <strong className="role-stat">{currentRole}</strong>
                  <span className="stat-note">Your current access level</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Registered users</span>
                  <strong>{isEditor ? users.length : '—'}</strong>
                  <span className="stat-note">{isEditor ? 'Available for record assignment' : 'Editor-managed workspace'}</span>
                </div>
              </section>

              <section className="panel profile-panel">
                <div className="panel-heading">
                  <div>
                    <h2>My profile</h2>
                    <p>Your signed-in account details</p>
                  </div>
                  <span className="status-pill">Authenticated</span>
                </div>
                <div className="profile-grid">
                  <div><span>Name</span><strong>{profile?.name}</strong></div>
                  <div><span>Email</span><strong>{profile?.email}</strong></div>
                  <div><span>Role</span><strong>{profile?.role}</strong></div>
                  <div><span>Department</span><strong>{profile?.department || 'Not specified'}</strong></div>
                  <div><span>Account ID</span><strong className="id-text">{profile?._id}</strong></div>
                </div>
              </section>
                     <ProfileRequests
                          isEditor={isEditor}
                                     profile={profile}
                                                        />

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent records</h2>
                    <p>Your latest accessible records</p>
                  </div>
                  <button className="secondary-button" onClick={goToRecords}>View all</button>
                </div>
                {records.length === 0 ? (
                  <div className="empty-state">
                    <strong>No records yet</strong>
                    <p>{isEditor ? 'Create a record and assign it to a viewer to get started.' : 'Records assigned to you will appear here.'}</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Record name</th><th>Department</th><th>Record ID</th><th>Action</th></tr></thead>
                      <tbody>
                        {records.slice(0, 5).map((record) => (
                          <tr key={record._id}>
                            <td className="record-name">{record.name}</td>
                            <td>{record.department}</td>
                            <td className="id-text">{record._id}</td>
                            <td><button className="table-action" onClick={() => openHistory(record)}>History</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {page === 'records' && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">RECORD DIRECTORY</p>
                  <h1>{isEditor ? 'Manage records' : 'My records'}</h1>
                  <p className="muted">{isEditor ? 'Records you created or have access to.' : 'Records assigned to your account.'}</p>
                </div>
                {isEditor && <button className="primary-button" onClick={openCreateForm}>＋ Create record</button>}
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div><h2>All accessible records</h2><p>{records.length} record(s) found</p></div>
                  <button className="secondary-button" onClick={loadDashboardData} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</button>
                </div>
                {records.length === 0 ? (
                  <div className="empty-state"><strong>No records found</strong><p>There are currently no records available for this account.</p></div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Record name</th><th>Department</th><th>Record ID</th><th>Actions</th></tr>
                      </thead>
                      <tbody>
                        {records.map((record) => (
                          <tr key={record._id}>
                            <td className="record-name">{record.name}</td>
                            <td>{record.department}</td>
                            <td className="id-text">{record._id}</td>
                            <td>
                              <div className="table-actions">
                                <button className="table-action" onClick={() => openHistory(record)}>History</button>
                                {isEditor && isRecordCreator(record) && (
                                  <button className="table-action" onClick={() => openEditForm(record)}>Edit</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {(page === 'create' || page === 'edit') && isEditor && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">RECORD MANAGEMENT</p>
                  <h1>{page === 'edit' ? 'Update record' : 'Create and assign record'}</h1>
                  <p className="muted">{page === 'edit' ? 'Saving changes creates a new immutable version.' : 'A new record is saved as Version 1 and assigned to a viewer.'}</p>
                </div>
              </section>

              <section className="panel form-panel">
                <form onSubmit={submitRecord} className="record-form">
                  <label>
                    Record name
                    <input value={formName} onChange={(event) => setFormName(event.target.value)} placeholder="Enter record name" required />
                  </label>
                  <label>
                    Department
                    <input value={formDepartment} onChange={(event) => setFormDepartment(event.target.value)} placeholder="Enter department" required />
                  </label>

                  {page === 'create' && (
                    <label>
                      Assign to viewer
                      <select value={formAssignedTo} onChange={(event) => setFormAssignedTo(event.target.value)} required>
                        <option value="">Select a viewer</option>
                        {viewerUsers.map((user) => (
                          <option key={user._id} value={user._id}>{user.name} — {user.email}</option>
                        ))}
                      </select>
                      {viewerUsers.length === 0 && <span className="field-help">No VIEWER accounts are available. Register a viewer account first.</span>}
                    </label>
                  )}

                  {page === 'edit' && (
                    <div className="notice">
                      Updating this record will create the next version. Existing versions will remain unchanged.
                    </div>
                  )}

                  <div className="form-actions">
                    <button type="button" className="secondary-button" onClick={goToRecords}>Cancel</button>
                    <button type="submit" className="primary-button" disabled={loading || (page === 'create' && viewerUsers.length === 0)}>
                      {loading ? 'Saving...' : page === 'edit' ? 'Save new version' : 'Create record'}
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}

          {page === 'history' && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">VERSION CONTROL</p>
                  <h1>Version history</h1>
                  <p className="muted">Every saved change is preserved as a separate version.</p>
                </div>
                <button className="secondary-button" onClick={goToRecords}>Back to records</button>
              </section>

              {selectedRecord && (
                <section className="panel record-summary">
                  <div><span>Record name</span><strong>{selectedRecord.name}</strong></div>
                  <div><span>Department</span><strong>{selectedRecord.department}</strong></div>
                  <div><span>Record ID</span><strong className="id-text">{selectedRecord._id}</strong></div>
                </section>
              )}

              <section className="panel">
                <div className="panel-heading">
                  <div><h2>Saved versions</h2><p>{versions.length} version(s)</p></div>
                  {loading && <span className="muted">Loading history...</span>}
                </div>
                {versions.length === 0 && !loading ? (
                  <div className="empty-state"><strong>No version history found</strong><p>Version history will appear here when available.</p></div>
                ) : (
                  <div className="version-list">
                    {versions.map((version, index) => (
                      <article className={`version-card ${index === versions.length - 1 ? 'latest' : ''}`} key={version._id || `${version.recordId}-${version.versionNumber}`}>
                        <div className="version-number">V{version.versionNumber}</div>
                        <div className="version-details">
                          <div className="version-title-row">
                            <strong>{version.name}</strong>
                            {index === versions.length - 1 && <span className="latest-pill">Latest version</span>}
                          </div>
                          <span>Department: {version.department}</span>
                          <span>Saved: {version.createdAt ? new Date(version.createdAt).toLocaleString() : 'Date unavailable'}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
