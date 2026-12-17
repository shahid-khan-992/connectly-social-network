import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FiHome, FiUser, FiUsers, FiMessageSquare, FiBell, FiSearch, FiLogOut, FiMoon, FiSun, FiX, FiHash, FiChevronDown, FiEdit2, FiBookmark } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { Avatar, useClickOutside } from './ui'

const links = [
  { to: '/', label: 'Home', icon: FiHome, end: true },
  { to: '/profile', label: 'Profile', icon: FiUser },
  { to: '/friends', label: 'Friends', icon: FiUsers },
  { to: '/messages', label: 'Messages', icon: FiMessageSquare, badge: 'messages' },
  { to: '/notifications', label: 'Notifications', icon: FiBell, badge: 'notifications' },
]

export default function Navbar() {
  const { state, getUser, logout, unreadNotifications, unreadMessages, showToast } = useApp()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.pathname, location.search])
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(boxRef, close, open)

  const results = useMemo(() => {
    const t = query.trim().toLowerCase()
    if (!t) return null
    return {
      users: state.users.filter((u) => u.name.toLowerCase().includes(t) || u.username.toLowerCase().includes(t)).slice(0, 4),
      posts: state.posts.filter((p) => p.text?.toLowerCase().includes(t)).slice(0, 3),
      groups: state.groups.filter((g) => g.name.toLowerCase().includes(t)).slice(0, 3),
    }
  }, [query, state.users, state.posts, state.groups])

  const badges = { messages: unreadMessages, notifications: unreadNotifications }
  const hasResults = results && (results.users.length || results.posts.length || results.groups.length)

  const submit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const go = (path) => {
    navigate(path)
    setQuery('')
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    showToast('You have been logged out', 'info')
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo" aria-label="Connectly home">
          <span className="logo-mark">C</span>
          <span className="logo-text">Connectly</span>
        </Link>

        <div className="search" ref={boxRef}>
          <form onSubmit={submit} className="search-form">
            <FiSearch className="search-icon" />
            <input
              type="search"
              placeholder="Search Connectly"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
              onFocus={() => setOpen(true)}
              aria-label="Search"
            />
            {query && (
              <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search"><FiX /></button>
            )}
          </form>

          {open && results && (
            <div className="search-drop">
              {!hasResults && <div className="search-none">No results for “{query}”</div>}
              {results.users.length > 0 && (
                <div className="drop-section">
                  <div className="drop-title">People</div>
                  {results.users.map((u) => (
                    <button key={u.id} className="drop-item" onClick={() => go(`/profile/${u.id}`)}>
                      <Avatar user={u} size={32} />
                      <div><b>{u.name}</b><small>@{u.username}</small></div>
                    </button>
                  ))}
                </div>
              )}
              {results.groups.length > 0 && (
                <div className="drop-section">
                  <div className="drop-title">Groups</div>
                  {results.groups.map((g) => (
                    <button key={g.id} className="drop-item" onClick={() => go(`/search?q=${encodeURIComponent(g.name)}&tab=groups`)}>
                      <img className="drop-thumb" src={g.image} alt="" />
                      <div><b>{g.name}</b><small>{g.members.toLocaleString()} members</small></div>
                    </button>
                  ))}
                </div>
              )}
              {results.posts.length > 0 && (
                <div className="drop-section">
                  <div className="drop-title">Posts</div>
                  {results.posts.map((p) => (
                    <button key={p.id} className="drop-item" onClick={() => go(`/post/${p.id}`)}>
                      <span className="drop-icon"><FiHash /></span>
                      <div><b>{getUser(p.userId).name}</b><small className="clamp-1">{p.text}</small></div>
                    </button>
                  ))}
                </div>
              )}
              {hasResults ? (
                <button className="drop-all" onClick={submit}>See all results for “{query}”</button>
              ) : null}
            </div>
          )}
        </div>

        <nav className="nav-links" aria-label="Main">
          {links.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className="nav-link" title={label}>
              <span className="nav-icon">
                <Icon />
                {badge && badges[badge] > 0 && <span className="badge">{badges[badge] > 9 ? '9+' : badges[badge]}</span>}
              </span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <AccountMenu onLogout={handleLogout} />
      </div>
    </header>
  )
}

function AccountMenu({ onLogout }) {
  const { state, me, toggleTheme } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)
  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const dark = state.theme === 'dark'
  const go = (path) => { setOpen(false); navigate(path) }

  return (
    <div className="account" ref={ref}>
      <button className={`account-btn ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu">
        <Avatar user={me} size={34} />
        <FiChevronDown className="account-chev" />
      </button>
      {open && (
        <div className="account-menu" role="menu">
          <button className="account-head" onClick={() => go('/profile')} role="menuitem">
            <Avatar user={me} size={46} />
            <span><b>{me.name}</b><small>View your profile</small></span>
          </button>
          <div className="menu-sep" />
          <button role="menuitem" onClick={() => go('/profile?edit=1')}><span className="mi"><FiEdit2 /></span> Edit profile & settings</button>
          <button role="menuitem" onClick={() => go('/saved')}><span className="mi"><FiBookmark /></span> Saved posts {state.saved?.length > 0 && <span className="pill">{state.saved.length}</span>}</button>
          <button role="menuitem" onClick={toggleTheme} className="theme-row">
            <span className="mi">{dark ? <FiSun /> : <FiMoon />}</span> Dark mode
            <span className={`mini-switch ${dark ? 'on' : ''}`} aria-hidden="true" />
          </button>
          <div className="menu-sep" />
          <button role="menuitem" className="danger" onClick={onLogout}><span className="mi"><FiLogOut /></span> Logout</button>
        </div>
      )}
    </div>
  )
}
