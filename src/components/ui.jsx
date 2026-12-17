import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiX, FiCheckCircle, FiInfo, FiAlertCircle, FiUserPlus, FiUserCheck, FiClock } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'

// ---------- Avatar with initials fallback ----------
const hue = (str = '') => [...str].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7)

export function Avatar({ user, size = 40, online = false, ring = false, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(false) }, [user?.avatar])
  const initials = (user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const style = { width: size, height: size, fontSize: size * 0.38 }
  return (
    <span className={`avatar ${ring ? 'avatar-ring' : ''} ${className}`} style={style}>
      {user?.avatar && !failed ? (
        <img src={user.avatar} alt={user.name} onError={() => setFailed(true)} loading="lazy" />
      ) : (
        <span className="avatar-fallback" style={{ background: `linear-gradient(135deg, hsl(${hue(user?.name)} 70% 55%), hsl(${(hue(user?.name) + 40) % 360} 70% 45%))` }}>
          {initials}
        </span>
      )}
      {online && <span className="online-dot" />}
    </span>
  )
}

// ---------- Modal ----------
export function Modal({ title, onClose, children, footer, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><FiX /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Toasts ----------
export function Toasts() {
  const { toasts } = useApp()
  const icons = { success: <FiCheckCircle />, info: <FiInfo />, error: <FiAlertCircle /> }
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {icons[t.type]} <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}

// ---------- Text with clickable #hashtags ----------
export function RichText({ text }) {
  if (!text) return null
  return text.split(/(#\w+)/g).map((part, i) =>
    part.startsWith('#') ? (
      <Link key={i} to={`/search?q=${encodeURIComponent(part)}`} className="hashtag">{part}</Link>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

// ---------- Friend status button ----------
export function FriendButton({ userId, small = false }) {
  const { state, sendFriendRequest, cancelFriendRequest, acceptRequest } = useApp()
  if (userId === ME) return null
  const cls = `btn ${small ? 'btn-sm' : ''}`
  if (state.friends.includes(userId))
    return <button className={`${cls} btn-soft`} disabled><FiUserCheck /> Friends</button>
  if (state.requests.includes(userId))
    return <button className={`${cls} btn-primary`} onClick={() => acceptRequest(userId)}><FiUserCheck /> Accept</button>
  if (state.sentRequests.includes(userId))
    return <button className={`${cls} btn-ghost`} onClick={() => cancelFriendRequest(userId)} title="Cancel request"><FiClock /> Requested</button>
  return <button className={`${cls} btn-primary`} onClick={() => sendFriendRequest(userId)}><FiUserPlus /> Add Friend</button>
}

export function EmptyState({ icon, title, text, children }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h4>{title}</h4>
      {text && <p>{text}</p>}
      {children}
    </div>
  )
}

export function useClickOutside(ref, onOutside, active = true) {
  useEffect(() => {
    if (!active) return
    const handler = (e) => ref.current && !ref.current.contains(e.target) && onOutside()
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onOutside, active])
}

// ---------- Image that fades in over a shimmer placeholder ----------
export function FadeImg({ className = '', onLoad, ...props }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <img
      {...props}
      className={`fade-img ${loaded ? 'is-loaded' : ''} ${className}`}
      onLoad={(e) => { setLoaded(true); onLoad?.(e) }}
      onError={() => setLoaded(true)}
    />
  )
}

// ---------- Post photo: shown uncropped on a blurred copy of itself ----------
export function MediaFrame({ src, alt = '', onOpen }) {
  return (
    <button type="button" className="media-frame" onClick={onOpen} aria-label="Open photo">
      <img className="media-blur" src={src} alt="" aria-hidden="true" />
      <FadeImg className="media-main" src={src} alt={alt} loading="lazy" />
    </button>
  )
}

// ---------- Full-screen photo viewer ----------
export function Lightbox({ src, caption, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button className="lightbox-close" onClick={onClose} aria-label="Close"><FiX /></button>
      <img src={src} alt={caption || ''} onClick={(e) => e.stopPropagation()} />
      {caption && <p className="lightbox-caption" onClick={(e) => e.stopPropagation()}>{caption}</p>}
    </div>
  )
}
