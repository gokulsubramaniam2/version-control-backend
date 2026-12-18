import { useCallback, useEffect, useState } from 'react'
import './ProfileRequests.css'

const API_URL = 'http://localhost:3000'

function ProfileRequests({ isEditor, profile }) {
    const [requests, setRequests] = useState([])
    const [name, setName] = useState(profile?.name || '')
    const [email, setEmail] = useState(profile?.email || '')
    const [department, setDepartment] = useState(profile?.department || '')
    const [message, setMessage] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const token = localStorage.getItem('token')

    const loadRequests = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/profile-change-requests`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load requests')
            }

            setRequests(Array.isArray(data) ? data : [])

        } catch (error) {
            setMessage(error.message)
        }
    }, [token])

    useEffect(() => {
    setName(profile?.name || '')
    setEmail(profile?.email || '')
    setDepartment(profile?.department || '')
}, [profile])
    useEffect(() => {
        loadRequests()
    }, [loadRequests])

    async function submitRequest(event) {
        event.preventDefault()

        setLoading(true)
        setMessage('')
        setSuccess('')

        try {
            const response = await fetch(
                `${API_URL}/profile-change-requests`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        department 
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Request submission failed')
            }

            setSuccess(data.message)
            await loadRequests()

        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    async function decideRequest(requestId, status) {
        setLoading(true)
        setMessage('')
        setSuccess('')

        try {
            const response = await fetch(
                `${API_URL}/profile-change-requests/${requestId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to process request')
            }

            setSuccess(data.message)
            await loadRequests()

        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="panel profile-requests-panel">
            <div className="panel-heading">
                <div>
                    <h2>
                        {isEditor
                            ? 'Profile change requests'
                            : 'Request profile changes'}
                    </h2>

                    <p>
                        {isEditor
                            ? 'Review requests submitted by viewers.'
                            : 'Submit changes for editor approval.'}
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={loadRequests}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {message && (
                <div className="message error">{message}</div>
            )}

            {success && (
                <div className="message success">{success}</div>
            )}

            {!isEditor && (
                <form
                    className="profile-request-form"
                    onSubmit={submitRequest}
                >
                    <label>
                        Requested name

                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Requested email

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </label>
                    <label>
                          Requested department

                         <input
                            type="text"
                            value={department}
                            onChange={(event) => setDepartment(event.target.value)}
                            placeholder="Enter your department"
                            required
                                        />
                    </label>

                    <button
                        className="primary-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit change request'}
                    </button>
                </form>
            )}

            <div className="profile-request-list">
                <h3>
                    {isEditor ? 'Submitted requests' : 'My request history'}
                </h3>

                {requests.length === 0 ? (
                    <div className="empty-state">
                        <strong>No requests found</strong>
                        <p>
                            {isEditor
                                ? 'Viewer requests will appear here.'
                                : 'Your submitted requests will appear here.'}
                        </p>
                    </div>
                ) : (
                    requests.map((request) => (
                        <article
                            className="profile-request-card"
                            key={request._id}
                        >
                            <div className="profile-request-details">
                                {isEditor && (
                                    <>
                                        <strong>
                                            {request.userId?.name || 'Viewer'}
                                        </strong>

                                        <span>
                                            Current email: {request.userId?.email || 'Unavailable'}
                                        </span>
                                        <span>
    Current department: {request.userId?.department || 'Not specified'}
</span>
                                    </>
                                )}

                                <span>
                                    Requested name: {request.requestedName}
                                </span>

                                <span>
                                    Requested email: {request.requestedEmail}
                                </span>
                                <span>
    Requested department: {request.requestedDepartment || 'Not specified'}
</span>

                                <span>
                                    Submitted: {new Date(request.createdAt).toLocaleString()}
                                </span>
                            </div>

                            <div className="profile-request-actions">
                                <span className={`request-status ${request.status.toLowerCase()}`}>
                                    {request.status}
                                </span>

                                {isEditor && request.status === 'PENDING' && (
                                    <div className="table-actions">
                                        <button
                                            className="table-action"
                                            disabled={loading}
                                            onClick={() => decideRequest(
                                                request._id,
                                                'APPROVED'
                                            )}
                                        >
                                            Approve
                                        </button>

                                        <button
                                            className="table-action reject-action"
                                            disabled={loading}
                                            onClick={() => decideRequest(
                                                request._id,
                                                'REJECTED'
                                            )}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    ))
                )}
            </div>
        </section>
    )
}

export default ProfileRequests