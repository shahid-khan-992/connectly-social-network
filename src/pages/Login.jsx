import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

export default function Login() {
  const { state, login, showToast, me, resetDemo } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('shahid@connectly.app')
  const [password, setPassword] = useState('password')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  if (state.isLoggedIn) return <Navigate to="/" replace />

  const submit = (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address')
    if (password.length < 6) return setError('Password must be at least 6 characters')
    setError('')
    login()
    navigate('/')
    showToast(`Welcome back, ${me.name.split(' ')[0]}! 👋`)
  }

  return (
    <div className="auth">
      <div className="auth-hero">
        <div className="logo big">
          <span className="logo-mark">C</span>
          <span className="logo-text">Connectly</span>
        </div>
        <h1>Connect with friends and the world around you.</h1>
        <p>Share moments, chat in groups, and discover what’s trending — all in one place.</p>
      </div>

      <form className="card auth-card" onSubmit={submit} noValidate>
        <h2>Log in</h2>
        <p className="muted">Demo account is filled in — just press Log in.</p>
        <label className="field">
          Email
          <span className="input-icon"><FiMail /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></span>
        </label>
        <label className="field">
          Password
          <span className="input-icon">
            <FiLock />
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" className="icon-btn eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <FiEyeOff /> : <FiEye />}
            </button>
          </span>
        </label>
        {error && <div className="error">{error}</div>}
        <button className="btn btn-primary btn-block btn-lg"><FiLogIn /> Log in</button>
        <div className="auth-links">
          <button type="button" className="link-btn" onClick={resetDemo}>Reset demo data</button>
          <Link to="/about">About Connectly</Link>
        </div>
      </form>
    </div>
  )
}
