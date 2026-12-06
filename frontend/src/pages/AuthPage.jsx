import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

const cities = [
  'Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Faisalabad',
  'Multan', 'Quetta', 'Sialkot', 'Gujranwala', 'Bahawalpur', 'Sargodha',
  'Sukkur', 'Jhang', 'Sheikhupura', 'Rahim Yar Khan', 'Mardan', 'Kasur',
  'Okara', 'Dera Ghazi Khan', 'Wah Cantt',
]

function AuthPage() {
  const location = useLocation()
  const isRegister = location.pathname === '/register'
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    city: '',
    address: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { token, user, login, register } = useAuth()
  const navigate = useNavigate()
  const signedInPath = user?.role === 'admin' ? '/admin' : '/'

  if (token) return <Navigate to={signedInPath} replace />

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await register(form)
        navigate('/login', {
          replace: true,
          state: { registered: true },
        })
      } else {
        const authenticatedUser = await login({ email: form.email, password: form.password })
        navigate(authenticatedUser?.role === 'admin' ? '/admin' : '/', { replace: true })
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="store-container auth-page">
      <div className="auth-story">
        <span className="eyebrow">WELCOME TO NOVA</span>
        <h1>Better everyday<br />starts right here.</h1>
        <p>Sign in to keep your essentials close, check your orders, and make your next setup feel just right.</p>
        <span className="auth-story-mark">N.</span>
      </div>
      <div className="auth-form-wrap">
        <span className="eyebrow">{isRegister ? 'JOIN THE NOVA EDIT' : 'GOOD TO HAVE YOU BACK'}</span>
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p>{isRegister ? 'A few details and you’re all set.' : 'Sign in to see your bag and orders.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <>
              <label className="form-field">Full name<input name="fullName" value={form.fullName} onChange={updateField} required minLength="2" maxLength="80" autoComplete="name" /></label>
              <div className="form-grid">
                <label className="form-field">Phone number<input name="phoneNumber" value={form.phoneNumber} onChange={updateField} required inputMode="numeric" pattern="[0-9]{11}" maxLength="11" placeholder="03XXXXXXXXX" autoComplete="tel" /></label>
                <label className="form-field">City<select name="city" value={form.city} onChange={updateField} required><option value="">Select city</option>{cities.map((city) => <option key={city}>{city}</option>)}</select></label>
              </div>
              <label className="form-field">Delivery address<input name="address" value={form.address} onChange={updateField} required maxLength="100" autoComplete="street-address" /></label>
            </>
          )}
          <label className="form-field">Email address<input name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" /></label>
          <label className="form-field">Password<input name="password" type="password" value={form.password} onChange={updateField} required minLength="6" autoComplete={isRegister ? 'new-password' : 'current-password'} /></label>
          {!isRegister && location.state?.registered && <p className="form-message" role="status">Your account is ready. Please sign in to continue.</p>}
          {error && <p className="api-notice" role="alert">{error}</p>}
          <button type="submit" className="button button-dark auth-submit" disabled={submitting}>{submitting ? 'One moment...' : isRegister ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : 'New to Nova Mobile?'}
          {' '}
          <Link to={isRegister ? '/login' : '/register'} state={location.state}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </div>
  )
}

export default AuthPage
