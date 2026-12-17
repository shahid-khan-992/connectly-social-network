import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiHeart, FiMessageCircle, FiUserPlus, FiUserCheck, FiMail, FiShare2, FiBell, FiCheck, FiX, FiCheckCircle } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { Avatar, EmptyState } from '../components/ui'
import { timeAgo } from '../utils'

const TYPE = {
  like: { icon: FiHeart, cls: 't-like' },
  comment: { icon: FiMessageCircle, cls: 't-comment' },
  friend_request: { icon: FiUserPlus, cls: 't-friend' },
  friend_accept: { icon: FiUserCheck, cls: 't-friend' },
  message: { icon: FiMail, cls: 't-message' },
  share: { icon: FiShare2, cls: 't-share' },
}

const FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'unread', label: 'Unread', match: (n) => !n.read },
  { key: 'like', label: 'Likes', match: (n) => n.type === 'like' },
  { key: 'comment', label: 'Comments', match: (n) => n.type === 'comment' || n.type === 'share' },
  { key: 'friend', label: 'Friend requests', match: (n) => n.type.startsWith('friend') },
  { key: 'message', label: 'Messages', match: (n) => n.type === 'message' },
]

export default function Notifications() {
  const { state, getUser, unreadNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification, acceptRequest, declineRequest } = useApp()
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()
  const list = [...state.notifications]
    .filter(FILTERS.find((f) => f.key === filter).match)
    .sort((a, b) => b.createdAt - a.createdAt)

  const open = (n) => {
    markNotificationRead(n.id)
    if (n.link) navigate(n.link)
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>Notifications</h1>
          <p className="muted">{unreadNotifications ? `You have ${unreadNotifications} unread notification${unreadNotifications > 1 ? 's' : ''}` : 'You’re all caught up 🎉'}</p>
        </div>
        <button className="btn btn-soft" onClick={markAllNotificationsRead} disabled={!unreadNotifications}><FiCheckCircle /> Mark all as read</button>
      </div>

      <div className="chip-tabs">
        {FILTERS.map((f) => (
          <button key={f.key} className={filter === f.key ? 'active' : ''} onClick={() => setFilter(f.key)}>{f.label}</button>
        ))}
      </div>

      <div className="card notif-list">
        {list.length === 0 && <EmptyState icon={<FiBell />} title="No notifications" text="Nothing to show for this filter." />}
        {list.map((n) => {
          const u = getUser(n.fromId)
          const { icon: Icon, cls } = TYPE[n.type] || TYPE.like
          const pendingRequest = n.type === 'friend_request' && !n.handled && state.requests.includes(n.fromId)
          return (
            <div key={n.id} className={`notif ${n.read ? '' : 'unread'}`}>
              <button className="notif-main" onClick={() => open(n)}>
                <span className="notif-avatar">
                  <Avatar user={u} size={52} />
                  <span className={`notif-type ${cls}`}><Icon /></span>
                </span>
                <span className="notif-text">
                  <span><b>{u.name}</b> {n.text}</span>
                  {n.preview && <span className="notif-preview clamp-1">“{n.preview}”</span>}
                  {n.handled && <span className="notif-preview">Request {n.handled}</span>}
                  <small className={n.read ? 'muted' : 'c-primary'}>{timeAgo(n.createdAt)}</small>
                </span>
              </button>
              <div className="notif-side">
                {pendingRequest && (
                  <div className="notif-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => acceptRequest(n.fromId)}><FiCheck /> Accept</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => declineRequest(n.fromId)}>Decline</button>
                  </div>
                )}
                {!n.read && <span className="unread-dot" aria-label="Unread" />}
                <button className="icon-btn subtle" onClick={() => deleteNotification(n.id)} aria-label="Remove notification" title="Remove"><FiX /></button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
