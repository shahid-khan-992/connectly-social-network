import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiSearch, FiMessageSquare, FiUserMinus, FiCheck, FiX, FiUsers, FiUserPlus, FiInbox } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import { Avatar, EmptyState, FriendButton } from '../components/ui'

export default function Friends() {
  const { state, getUser, unfriend, acceptRequest, declineRequest, openDirectChat } = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'all'
  const [filter, setFilter] = useState('')
  const navigate = useNavigate()

  const friends = state.friends.map(getUser).filter((u) => u.name.toLowerCase().includes(filter.toLowerCase()))
  const requests = state.requests.map(getUser)
  const suggestions = state.users.filter((u) => u.id !== ME && !state.friends.includes(u.id) && !state.requests.includes(u.id))

  const tabs = [
    { key: 'all', label: 'All Friends', count: state.friends.length },
    { key: 'requests', label: 'Requests', count: requests.length },
    { key: 'suggestions', label: 'Suggestions', count: suggestions.length },
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Friends</h1>
          <p className="muted">Manage your friends, requests and discover new people.</p>
        </div>
        {tab === 'all' && (
          <div className="input-icon">
            <FiSearch />
            <input placeholder="Search friends…" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
        )}
      </div>

      <div className="tabs tabs-card">
        {tabs.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setParams({ tab: t.key })}>
            {t.label} <span className="pill">{t.count}</span>
          </button>
        ))}
      </div>

      {tab === 'all' &&
        (friends.length === 0 ? (
          <div className="card"><EmptyState icon={<FiUsers />} title={filter ? 'No friends match your search' : 'No friends yet'} text="Check the Suggestions tab to find people." /></div>
        ) : (
          <div className="people-grid">
            {friends.map((u) => (
              <div className="card person" key={u.id}>
                <div className="person-cover" style={{ backgroundImage: `url(${u.cover})` }} />
                <Link to={`/profile/${u.id}`}><Avatar user={u} size={84} ring online={u.online} /></Link>
                <Link to={`/profile/${u.id}`}><h4>{u.name}</h4></Link>
                <small className="muted">{u.mutual} mutual friends</small>
                <div className="person-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/messages?c=${openDirectChat(u.id)}`)}><FiMessageSquare /> Message</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => unfriend(u.id)} title="Unfriend" aria-label={`Unfriend ${u.name}`}><FiUserMinus /></button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'requests' &&
        (requests.length === 0 ? (
          <div className="card"><EmptyState icon={<FiInbox />} title="No pending requests" text="When someone sends you a request it will show up here." /></div>
        ) : (
          <div className="people-grid">
            {requests.map((u) => (
              <div className="card person" key={u.id}>
                <div className="person-cover" style={{ backgroundImage: `url(${u.cover})` }} />
                <Link to={`/profile/${u.id}`}><Avatar user={u} size={84} ring /></Link>
                <Link to={`/profile/${u.id}`}><h4>{u.name}</h4></Link>
                <small className="muted">{u.mutual} mutual friends</small>
                <div className="person-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => acceptRequest(u.id)}><FiCheck /> Accept</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => declineRequest(u.id)}><FiX /> Decline</button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'suggestions' &&
        (suggestions.length === 0 ? (
          <div className="card"><EmptyState icon={<FiUserPlus />} title="You know everyone!" text="No more suggestions right now." /></div>
        ) : (
          <div className="people-grid">
            {suggestions.map((u) => (
              <div className="card person" key={u.id}>
                <div className="person-cover" style={{ backgroundImage: `url(${u.cover})` }} />
                <Link to={`/profile/${u.id}`}><Avatar user={u} size={84} ring /></Link>
                <Link to={`/profile/${u.id}`}><h4>{u.name}</h4></Link>
                <small className="muted">{u.mutual} mutual friends</small>
                <div className="person-actions"><FriendButton userId={u.id} small /></div>
              </div>
            ))}
          </div>
        ))}
    </div>
  )
}
