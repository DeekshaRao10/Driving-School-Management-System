import { useCallback, useEffect, useState } from 'react'
import api, { downloadFile } from './services/api'
import './App.css'

function messageFrom(error) {
  const detail = error.response?.data?.detail
  return Array.isArray(detail)
    ? detail.map((item) => item.msg).join(', ')
    : detail || error.message || 'Something went wrong.'
}

function Login({ onLogin, onEnquiry }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showEnquiry, setShowEnquiry] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      await onLogin(email, password)
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-mark">DS</div>
        <p className="eyebrow">DRIVING SCHOOL MANAGEMENT</p>
        <h1>{showEnquiry ? 'Get on the road' : 'Welcome back'}</h1>
        <p className="muted">
          {showEnquiry
            ? 'Send us your details and our team will help you choose a course.'
            : 'Sign in to manage your lessons, documents and payments.'}
        </p>
        {showEnquiry ? (
          <EnquiryForm onEnquiry={onEnquiry} onCancel={() => setShowEnquiry(false)} />
        ) : (
          <form className="stack" onSubmit={submit}>
            <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {error && <p className="error">{error}</p>}
            <button className="primary-button" type="submit">Sign in</button>
            <button className="text-button" type="button" onClick={() => setShowEnquiry(true)}>New here? Make an enquiry</button>
          </form>
        )}
      </section>
    </main>
  )
}

function EnquiryForm({ onEnquiry, onCancel }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', course_interest: '', message: '' })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      await onEnquiry(form)
      setNotice('Thanks! Your enquiry has been sent.')
      setForm({ name: '', phone: '', email: '', course_interest: '', message: '' })
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <label>Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Phone<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
      <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <label>Course of interest<input value={form.course_interest} onChange={(event) => setForm({ ...form, course_interest: event.target.value })} placeholder="e.g. Beginner driving course" /></label>
      <label>Message<textarea rows="3" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
      {notice && <p className="success">{notice}</p>}
      {error && <p className="error">{error}</p>}
      <button className="primary-button" type="submit">Send enquiry</button>
      <button className="text-button" type="button" onClick={onCancel}>Back to sign in</button>
    </form>
  )
}

function AdminWorkspace() {
  const [tab, setTab] = useState('Enquiries')
  const [enquiries, setEnquiries] = useState([])
  const [courses, setCourses] = useState([])
  const [documents, setDocuments] = useState([])
  const [payments, setPayments] = useState([])
  const [selectedCourses, setSelectedCourses] = useState({})
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const fetchData = useCallback(async () => {
    const [enquiryResult, courseResult, documentResult, paymentResult] = await Promise.all([
      api.get('/enquiries'),
      api.get('/courses'),
      api.get('/learner-documents'),
      api.get('/payments'),
    ])
    return {
      enquiries: enquiryResult.data.items,
      courses: courseResult.data.items,
      documents: documentResult.data.items,
      payments: paymentResult.data.items,
    }
  }, [])

  const applyData = useCallback((data) => {
    setEnquiries(data.enquiries)
    setCourses(data.courses)
    setDocuments(data.documents)
    setPayments(data.payments)
  }, [])

  const loadData = useCallback(async () => {
    try {
      applyData(await fetchData())
      setError('')
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }, [applyData, fetchData])

  useEffect(() => {
    let active = true
    fetchData().then((data) => {
      if (active) applyData(data)
    }).catch((requestError) => {
      if (active) setError(messageFrom(requestError))
    })
    return () => { active = false }
  }, [applyData, fetchData])

  async function convert(enquiry) {
    const courseId = selectedCourses[enquiry.id]
    if (!courseId) {
      setError('Choose a course before converting this enquiry.')
      return
    }
    setError('')
    setNotice('')
    try {
      const response = await api.put(`/enquiries/${enquiry.id}/status`, {
        status: 'converted',
        course_id: Number(courseId),
      })
      setNotice(`Learner account created for ${response.data.name} (${response.data.email}). Temporary password: ${response.data.temporary_password}`)
      await loadData()
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  async function updateDocument(document, status) {
    setError('')
    try {
      await api.put(`/learner-documents/${document.id}/status`, { status })
      await loadData()
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  async function openDocument(document) {
    try {
      await downloadFile(`/learner-documents/${document.id}/file`, document.file_name)
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  return (
    <>
      <nav className="tabs" aria-label="Admin sections">
        {['Enquiries', 'Documents', 'Payments & invoices'].map((name) => (
          <button key={name} className={tab === name ? 'tab active' : 'tab'} onClick={() => setTab(name)}>{name}</button>
        ))}
      </nav>
      {error && <p className="error page-alert">{error}</p>}
      {notice && <div className="notice page-alert"><span>{notice}</span><button aria-label="Dismiss" onClick={() => setNotice('')}>×</button></div>}
      {tab === 'Enquiries' && (
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">LEAD MANAGEMENT</p><h2>Enquiries</h2></div><button className="secondary-button" onClick={loadData}>Refresh</button></div>
          {enquiries.length === 0 ? <p className="empty">No enquiries yet.</p> : (
            <div className="cards">
              {enquiries.map((item) => (
                <article className="record-card" key={item.id}>
                  <div className="row-between"><h3>{item.name}</h3><span className={`badge ${item.status}`}>{item.status.replace('_', ' ')}</span></div>
                  <p>{item.email || 'No email'} · {item.phone}</p>
                  <p className="muted">{item.course_interest || 'No course selected'}{item.message ? ` — ${item.message}` : ''}</p>
                  {item.status !== 'converted' && item.status !== 'closed' && (
                    <div className="inline-form">
                      <select aria-label={`Course for ${item.name}`} value={selectedCourses[item.id] || ''} onChange={(event) => setSelectedCourses({ ...selectedCourses, [item.id]: event.target.value })}>
                        <option value="">Select course</option>
                        {courses.map((course) => <option value={course.id} key={course.id}>{course.name}</option>)}
                      </select>
                      <button className="primary-button compact" onClick={() => convert(item)}>Convert to learner</button>
                    </div>
                  )}
                  {item.learner_id && <p className="success">Learner account #{item.learner_id}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      {tab === 'Documents' && (
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">IDENTITY & LICENCE FILES</p><h2>Learner documents</h2></div><button className="secondary-button" onClick={loadData}>Refresh</button></div>
          <div className="table-scroll"><table><thead><tr><th>Learner</th><th>Document</th><th>Uploaded</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{documents.map((item) => <tr key={item.id}><td>#{item.learner_id}</td><td>{item.file_url ? <button className="link-button" onClick={() => openDocument(item)}>{item.file_name}</button> : item.file_name}<small>{item.document_type}</small></td><td>{new Date(item.uploaded_at).toLocaleDateString()}</td><td><span className={`badge ${item.status}`}>{item.status}</span></td><td><div className="action-group"><button className="small-button" onClick={() => updateDocument(item, 'verified')}>Verify</button><button className="small-button danger-button" onClick={() => updateDocument(item, 'rejected')}>Reject</button></div></td></tr>)}</tbody>
          </table></div>
          {documents.length === 0 && <p className="empty">No documents uploaded yet.</p>}
        </section>
      )}
      {tab === 'Payments & invoices' && (
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">PAYMENT HISTORY</p><h2>Payments & invoices</h2></div><button className="secondary-button" onClick={loadData}>Refresh</button></div>
          <div className="table-scroll"><table><thead><tr><th>Learner</th><th>Base</th><th>GST</th><th>Total</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>{payments.map((item) => <tr key={item.id}><td>#{item.learner_id}</td><td>₹{Number(item.amount).toFixed(2)}</td><td>₹{Number(item.gst_amount).toFixed(2)} ({Number(item.gst_rate).toFixed(0)}%)</td><td>₹{Number(item.total_amount).toFixed(2)}</td><td><span className={`badge ${item.status}`}>{item.status}</span></td><td>{item.status === 'paid' ? <button className="link-button" onClick={() => downloadFile(`/payments/${item.id}/receipt.pdf`, `invoice-${item.id}.pdf`).catch((downloadError) => setError(messageFrom(downloadError)))}>Download PDF</button> : '—'}</td></tr>)}</tbody>
          </table></div>
          {payments.length === 0 && <p className="empty">No payments recorded.</p>}
        </section>
      )}
    </>
  )
}

function StudentWorkspace({ user }) {
  const [tab, setTab] = useState('Payments')
  const [profile, setProfile] = useState(null)
  const [overview, setOverview] = useState(null)
  const [documents, setDocuments] = useState([])
  const [amount, setAmount] = useState('')
  const [documentType, setDocumentType] = useState('Identity document')
  const [file, setFile] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const fetchData = useCallback(async () => {
    const [profileResult, overviewResult] = await Promise.all([
      api.get('/student/profile'),
      api.get('/student/payment-overview'),
    ])
    const documentResult = await api.get(`/learner-documents/learner/${profileResult.data.id}`)
    return {
      profile: profileResult.data,
      overview: overviewResult.data,
      documents: documentResult.data.items,
    }
  }, [])

  const applyData = useCallback((data) => {
    setProfile(data.profile)
    setOverview(data.overview)
    setAmount((current) => current || String(data.overview.outstanding_balance))
    setDocuments(data.documents)
  }, [])

  const loadData = useCallback(async () => {
    try {
      applyData(await fetchData())
      setError('')
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }, [applyData, fetchData])

  useEffect(() => {
    let active = true
    fetchData().then((data) => {
      if (active) applyData(data)
    }).catch((requestError) => {
      if (active) setError(messageFrom(requestError))
    })
    return () => { active = false }
  }, [applyData, fetchData])

  async function startCheckout(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const { data: order } = await api.post('/payments/razorpay/order', { amount: Number(amount) })
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://checkout.razorpay.com/v1/checkout.js'
          script.onload = resolve
          script.onerror = () => reject(new Error('Could not load Razorpay Checkout.'))
          document.body.appendChild(script)
        })
      }
      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Driving School',
        description: `Course payment + GST (₹${Number(order.gst_amount).toFixed(2)} GST)`,
        order_id: order.order_id,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: '#146c5a' },
        handler: async (result) => {
          try {
            const verification = await api.post('/payments/razorpay/verify', result)
            setNotice(`Payment received. Invoice ${verification.data.invoice_number} is ready to download.`)
            await loadData()
          } catch (requestError) {
            setError(messageFrom(requestError))
          } finally {
            setBusy(false)
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      })
      checkout.open()
    } catch (requestError) {
      setError(messageFrom(requestError))
      setBusy(false)
    }
  }

  async function uploadDocument(event) {
    event.preventDefault()
    if (!file) return
    setError('')
    setNotice('')
    const formData = new FormData()
    formData.append('document_type', documentType)
    formData.append('file', file)
    try {
      await api.post('/learner-documents/upload', formData)
      setFile(null)
      event.target.reset()
      setNotice('Document uploaded for verification.')
      await loadData()
    } catch (requestError) {
      setError(messageFrom(requestError))
    }
  }

  return (
    <>
      <nav className="tabs" aria-label="Student sections">
        {['Payments', 'Documents'].map((name) => <button key={name} className={tab === name ? 'tab active' : 'tab'} onClick={() => setTab(name)}>{name}</button>)}
      </nav>
      {error && <p className="error page-alert">{error}</p>}
      {notice && <div className="notice page-alert"><span>{notice}</span><button aria-label="Dismiss" onClick={() => setNotice('')}>×</button></div>}
      {tab === 'Payments' && (
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>Payments</h2><p className="muted">{profile ? `${profile.course?.name || 'Course'} · ${user.name}` : user.name}</p></div><button className="secondary-button" onClick={loadData}>Refresh</button></div>
          {overview && (
            <>
              <div className="summary-grid">
                <div className="summary-card"><span>Course fees</span><strong>₹{Number(overview.total_fee).toFixed(2)}</strong></div>
                <div className="summary-card"><span>Paid (before GST)</span><strong>₹{Number(overview.total_paid).toFixed(2)}</strong></div>
                <div className="summary-card highlight"><span>Balance due</span><strong>₹{Number(overview.outstanding_balance).toFixed(2)}</strong></div>
              </div>
              {Number(overview.outstanding_balance) > 0 && (
                <form className="checkout-form" onSubmit={startCheckout}>
                  <label>Amount before GST (INR)<input type="number" min="0.01" max={overview.outstanding_balance} step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
                  <p className="muted">GST is calculated at checkout. Payments use Razorpay test mode.</p>
                  <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Opening secure checkout…' : 'Pay securely with Razorpay'}</button>
                </form>
              )}
              <h3 className="subheading">Payment history</h3>
              <div className="table-scroll"><table><thead><tr><th>Date</th><th>Base</th><th>GST</th><th>Total</th><th>Status</th><th>Receipt</th></tr></thead>
                <tbody>{overview.payments.map((item) => <tr key={item.id}><td>{new Date(item.payment_date).toLocaleDateString()}</td><td>₹{Number(item.amount).toFixed(2)}</td><td>₹{Number(item.gst_amount).toFixed(2)}</td><td>₹{Number(item.total_amount).toFixed(2)}</td><td><span className={`badge ${item.status}`}>{item.status}</span></td><td>{item.status === 'paid' ? <button className="link-button" onClick={() => downloadFile(`/payments/student/${item.id}/receipt.pdf`, `invoice-${item.id}.pdf`).catch((downloadError) => setError(messageFrom(downloadError)))}>Download PDF</button> : '—'}</td></tr>)}</tbody>
              </table></div>
              {overview.payments.length === 0 && <p className="empty">No payments yet.</p>}
            </>
          )}
        </section>
      )}
      {tab === 'Documents' && (
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">SECURE DOCUMENT STORAGE</p><h2>Your documents</h2></div><button className="secondary-button" onClick={loadData}>Refresh</button></div>
          <form className="upload-form" onSubmit={uploadDocument}>
            <label>Document type<input required value={documentType} onChange={(event) => setDocumentType(event.target.value)} /></label>
            <label>Choose file<input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" required onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
            <p className="muted">PDF, PNG or JPEG · maximum 10 MB</p>
            <button className="primary-button" type="submit" disabled={!file}>Upload document</button>
          </form>
          <div className="document-list">{documents.map((item) => <article className="document-row" key={item.id}><div><strong>{item.document_type}</strong><p className="muted">{item.file_name} · {new Date(item.uploaded_at).toLocaleDateString()}</p>{item.remarks && <p className="muted">{item.remarks}</p>}</div><div className="action-group"><span className={`badge ${item.status}`}>{item.status}</span>{item.file_url && <button className="link-button" onClick={() => downloadFile(`/learner-documents/${item.id}/file`, item.file_name).catch((downloadError) => setError(messageFrom(downloadError)))}>Download</button>}</div></article>)}</div>
          {documents.length === 0 && <p className="empty">No documents uploaded yet.</p>}
        </section>
      )}
    </>
  )
}

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) return
    api.get('/auth/me').then((response) => setUser(response.data)).catch(() => {
      localStorage.removeItem('access_token')
    })
  }, [])

  async function login(email, password) {
    const body = new URLSearchParams({ username: email, password })
    const { data } = await api.post('/auth/login', body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    localStorage.setItem('access_token', data.access_token)
    const account = await api.get('/auth/me')
    setUser(account.data)
  }

  async function createEnquiry(enquiry) {
    await api.post('/enquiries', enquiry)
  }

  function logout() {
    localStorage.removeItem('access_token')
    setUser(null)
  }

  return user ? (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark small">DS</span><span>Drive<span className="brand-accent">wise</span></span></a>
        <div className="account-menu"><span>{user.name}<small>{user.role}</small></span><button className="secondary-button" onClick={logout}>Sign out</button></div>
      </header>
      <main className="workspace">
        <div className="welcome"><p className="eyebrow">{user.role === 'admin' ? 'SCHOOL OPERATIONS' : 'LEARNER PORTAL'}</p><h1>{user.role === 'admin' ? 'Good to see you.' : `Hello, ${user.name.split(' ')[0]}.`}</h1><p className="muted">{user.role === 'admin' ? 'Manage enquiries, review documents and issue GST invoices.' : 'Keep your documents and course payments in one place.'}</p></div>
        {user.role === 'admin' ? <AdminWorkspace /> : user.role === 'student' ? <StudentWorkspace user={user} /> : <p className="error">This portal is available to student and admin accounts.</p>}
      </main>
      <footer>Drivewise · Secure learner services</footer>
    </div>
  ) : (
    <Login onLogin={login} onEnquiry={createEnquiry} />
  )
}

export default App
