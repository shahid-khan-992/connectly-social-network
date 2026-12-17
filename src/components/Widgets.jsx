import { useMemo } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FiTrendingUp, FiUsers, FiBookmark, FiUserPlus, FiImage, FiPlusCircle } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { trendingSeed, ME } from '../data'
import { Avatar, FriendButton } from './ui'
import { compact, hashtagsOf } from '../utils'

export function Trending() {
  const { state } = useApp()
  const topics = useMemo(() => {
    const counts = { ...trendingSeed }
    state.posts.forEach((p) => hashtagsOf(p.text).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [state.posts])

  return (
    <section className="card widget">
      <h4 className="widget-title"><FiTrendingUp /> Trending Topics</h4>
      <ol className="trending">
        {topics.map(([tag, count], i) => (
          <li key={tag}>
            <Link to={`/search?q=${encodeURIComponent('#' + tag)}`}>
              <span className="trend-rank">{i + 1}</span>
              <div>
                <b>#{tag}</b>
                <small>{compact(count)} posts</small>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Suggestions() {
  const { state, getUser } = useApp()
  const list = state.users.filter(
    (u) => u.id !== ME && !state.friends.includes(u.id) && !state.requests.includes(u.id)
  ).slice(0, 3)
  if (!list.length) return null
  return (
    <section className="card widget">
      <div className="widget-title-row">
        <h4 className="widget-title">People you may know</h4>
        <Link to="/friends?tab=suggestions" className="link-sm">See all</Link>
      </div>
      {list.map((u) => (
        <div className="mini-user" key={u.id}>
          <Link to={`/profile/${u.id}`}><Avatar user={getUser(u.id)} size={40} /></Link>
          <div className="mini-user-info">
            <Link to={`/profile/${u.id}`}><b>{u.name}</b></Link>
            <small>{u.mutual} mutual friends</small>
          </div>
          <FriendButton userId={u.id} small />
        </div>
      ))}
    </section>
  )
}

export function OnlineFriends() {
  const { state, getUser, openDirectChat } = useApp()
  const navigate = useNavigate()
  const online = state.friends.map(getUser).filter((u) => u.online)
  return (
    <section className="card widget">
      <h4 className="widget-title">Online now <span className="pill">{online.length}</span></h4>
      {online.length === 0 && <p className="muted">No friends online right now.</p>}
      {online.map((u) => (
        <button key={u.id} className="mini-user clickable" onClick={() => navigate(`/messages?c=${openDirectChat(u.id)}`)}>
          <Avatar user={u} size={36} online />
          <span>{u.name}</span>
        </button>
      ))}
    </section>
  )
}

export function LeftSidebar() {
  const { state, me } = useApp()
  const myGroups = state.groups.filter((g) => state.joinedGroups.includes(g.id))
  const myPosts = state.posts.filter((p) => p.userId === ME).length
  return (
    <>
      <section className="card profile-mini">
        <div className="profile-mini-cover" style={{ backgroundImage: `url(${me.cover})` }} />
        <Link to="/profile"><Avatar user={me} size={64} ring /></Link>
        <Link to="/profile"><h4>{me.name}</h4></Link>
        <small className="muted">@{me.username}</small>
        <div className="profile-mini-stats">
          <div><b>{myPosts}</b><small>Posts</small></div>
          <div><b>{state.friends.length}</b><small>Friends</small></div>
          <div><b>{myGroups.length}</b><small>Groups</small></div>
        </div>
      </section>

      <nav className="card side-nav" aria-label="Shortcuts">
        <h4 className="widget-title side-nav-title">Shortcuts</h4>
        <NavLink to="/saved"><span className="sn-icon sn-amber"><FiBookmark /></span> Saved posts {state.saved.length > 0 && <span className="pill">{state.saved.length}</span>}</NavLink>
        <Link to="/friends?tab=requests"><span className="sn-icon sn-green"><FiUserPlus /></span> Friend requests {state.requests.length > 0 && <span className="pill">{state.requests.length}</span>}</Link>
        <Link to="/search?q=&tab=groups"><span className="sn-icon sn-blue"><FiUsers /></span> Discover groups</Link>
        <Link to="/profile?tab=photos"><span className="sn-icon sn-pink"><FiImage /></span> My photos</Link>
        <Link to="/messages?new=1"><span className="sn-icon sn-violet"><FiPlusCircle /></span> New group chat</Link>
      </nav>

      <section className="card widget">
        <h4 className="widget-title"><FiBookmark /> Your groups</h4>
        {myGroups.length === 0 && <p className="muted">You haven’t joined any groups yet.</p>}
        {myGroups.map((g) => (
          <Link key={g.id} to={`/search?q=${encodeURIComponent(g.name)}&tab=groups`} className="mini-user">
            <img className="group-thumb" src={g.image} alt="" />
            <div className="mini-user-info"><b>{g.name}</b><small>{compact(g.members)} members</small></div>
          </Link>
        ))}
      </section>
    </>
  )
}
