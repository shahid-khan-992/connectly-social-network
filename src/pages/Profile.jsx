import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { FiEdit2, FiMapPin, FiCalendar, FiLink, FiMessageSquare, FiCamera, FiImage, FiFileText, FiUserMinus, FiLock } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import PostCard from '../components/PostCard'
import CreatePost from '../components/CreatePost'
import { Avatar, EmptyState, FriendButton, Modal } from '../components/ui'
import { imageFileToDataURL } from '../utils'

// Other users' friend lists are not in the seed data, so derive a stable one.
const seeded = (a, b) => [...(a + b)].reduce((h, c) => (h * 33 + c.charCodeAt(0)) % 1000, 5)

export default function Profile() {
  const { id: paramId } = useParams()
  const id = paramId || ME
  const isMe = id === ME
  const { state, getUser, unfriend, openDirectChat } = useApp()
  const navigate = useNavigate()
  const user = state.users.find((u) => u.id === id)
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') || 'posts')
  const [order, setOrder] = useState('newest')
  const [editing, setEditing] = useState(isMe && params.get('edit') === '1')

  // Deep links from the account menu and sidebar: ?edit=1 and ?tab=photos
  useEffect(() => {
    const t = params.get('tab')
    if (t) setTab(t)
    if (params.get('edit') === '1' && isMe) setEditing(true)
    if (t || params.get('edit')) setParams({}, { replace: true })
  }, [params, setParams, isMe])

  // Start on the Posts tab when moving to someone else's profile.
  useEffect(() => { if (!params.get('tab')) setTab('posts') }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const posts = useMemo(
    () =>
      state.posts
        .filter((p) => p.userId === id)
        .sort((a, b) => (order === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt)),
    [state.posts, id, order]
  )

  const friends = useMemo(() => {
    if (isMe) return state.friends.map(getUser)
    const list = state.users.filter((u) => u.id !== id && u.id !== ME && seeded(u.id, id) % 2 === 0)
    return state.friends.includes(id) ? [getUser(ME), ...list] : list
  }, [isMe, id, state.friends, state.users, getUser])

  if (!user) {
    return (
      <div className="card narrow">
        <EmptyState icon={<FiUserMinus />} title="User not found" text="This profile doesn’t exist or was removed.">
          <Link to="/" className="btn btn-primary">Back to home</Link>
        </EmptyState>
      </div>
    )
  }

  const photos = posts.filter((p) => p.image)
  const isFriend = state.friends.includes(id)
  const friendCount = isMe ? state.friends.length : user.friendCount || friends.length
  const isPrivate = !isMe && !isFriend && user.settings?.privateAccount

  const message = () => navigate(`/messages?c=${openDirectChat(id)}`)

  return (
    <div className="profile-page">
      <section className="card profile-header">
        <div className="cover" style={{ backgroundImage: `url(${user.cover})` }} />
        <div className="profile-row">
          <Avatar user={user} size={132} ring online={!isMe && user.online} className="profile-avatar" />
          <div className="profile-title">
            <h1>{user.name}</h1>
            <span className="muted">@{user.username}</span>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
            <div className="profile-facts">
              {user.location && <span><FiMapPin /> {user.location}</span>}
              {user.joined && <span><FiCalendar /> Joined {user.joined}</span>}
              {user.website && <a href={user.website} target="_blank" rel="noopener noreferrer"><FiLink /> {user.website.replace(/^https?:\/\//, '')}</a>}
            </div>
          </div>
          <div className="profile-actions">
            {isMe ? (
              <button className="btn btn-primary" onClick={() => setEditing(true)}><FiEdit2 /> Edit Profile</button>
            ) : (
              <>
                <FriendButton userId={id} />
                <button className="btn btn-soft" onClick={message}><FiMessageSquare /> Message</button>
                {isFriend && <button className="btn btn-ghost" onClick={() => unfriend(id)} title="Unfriend"><FiUserMinus /></button>}
              </>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div><b>{posts.length}</b><span>Posts</span></div>
          <div><b>{friendCount}</b><span>Friends</span></div>
          <div><b>{photos.length}</b><span>Photos</span></div>
        </div>

        <div className="tabs">
          {[['posts', 'Posts', FiFileText], ['friends', 'Friends', null], ['photos', 'Photos', FiImage]].map(([key, label]) => (
            <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>
      </section>

      {isPrivate ? (
        <div className="card"><EmptyState icon={<FiLock />} title="This account is private" text="Add as a friend to see their posts." /></div>
      ) : (
        <div className="layout-2">
          <aside className="col-side">
            <section className="card widget">
              <h4 className="widget-title">Intro</h4>
              <p>{user.bio || 'No bio yet.'}</p>
              <ul className="facts-list">
                {user.location && <li><FiMapPin /> Lives in <b>{user.location}</b></li>}
                {user.joined && <li><FiCalendar /> Joined <b>{user.joined}</b></li>}
              </ul>
              {isMe && <button className="btn btn-soft btn-block" onClick={() => setEditing(true)}>Edit details</button>}
            </section>

            <section className="card widget">
              <div className="widget-title-row">
                <h4 className="widget-title">Friends <span className="muted">· {friendCount}</span></h4>
                <button className="link-sm link-btn" onClick={() => setTab('friends')}>See all</button>
              </div>
              <div className="friend-thumbs">
                {friends.slice(0, 9).map((f) => (
                  <Link key={f.id} to={f.id === ME ? '/profile' : `/profile/${f.id}`} className="friend-thumb">
                    <Avatar user={f} size={72} />
                    <span>{f.name.split(' ')[0]}</span>
                  </Link>
                ))}
              </div>
            </section>
          </aside>

          <section className="col-main">
            {tab === 'posts' && (
              <>
                {isMe && <CreatePost />}
                <div className="section-bar">
                  <h3>{isMe ? 'My posts' : 'Posts'}</h3>
                  <select value={order} onChange={(e) => setOrder(e.target.value)} aria-label="Sort posts">
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </div>
                {posts.length === 0 ? (
                  <div className="card"><EmptyState icon={<FiFileText />} title="No posts yet" /></div>
                ) : (
                  posts.map((p) => <PostCard key={p.id} post={p} />)
                )}
              </>
            )}

            {tab === 'friends' && (
              <div className="card">
                <h3 className="card-title">Friends ({friends.length})</h3>
                <div className="friends-list">
                  {friends.map((f) => (
                    <div key={f.id} className="friend-row">
                      <Link to={f.id === ME ? '/profile' : `/profile/${f.id}`}><Avatar user={f} size={56} /></Link>
                      <div className="mini-user-info">
                        <Link to={f.id === ME ? '/profile' : `/profile/${f.id}`}><b>{f.name}</b></Link>
                        <small>{f.location || `@${f.username}`}</small>
                      </div>
                      <FriendButton userId={f.id} small />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'photos' && (
              <div className="card">
                <h3 className="card-title">Photos</h3>
                {photos.length === 0 ? (
                  <EmptyState icon={<FiImage />} title="No photos yet" />
                ) : (
                  <div className="photo-grid">
                    {photos.map((p) => (
                      <Link key={p.id} to={`/post/${p.id}`}><img src={p.image} alt="" loading="lazy" /></Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {editing && <EditProfileModal onClose={() => setEditing(false)} />}
    </div>
  )
}

function EditProfileModal({ onClose }) {
  const { me, updateProfile, showToast } = useApp()
  const [form, setForm] = useState({
    name: me.name, username: me.username, bio: me.bio || '', location: me.location || '', website: me.website || '',
    avatar: me.avatar, cover: me.cover,
    settings: { privateAccount: false, emailNotifications: true, showOnline: true, ...me.settings },
  })
  const [errors, setErrors] = useState({})
  const avatarInput = useRef(null)
  const coverInput = useRef(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setSetting = (key) => (e) => setForm((f) => ({ ...f, settings: { ...f.settings, [key]: e.target.checked } }))

  const pickImage = (key, max) => async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const url = await imageFileToDataURL(file, max)
      setForm((f) => ({ ...f, [key]: url }))
    } catch {
      showToast('Could not read that image', 'error')
    }
  }

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!/^[a-z0-9._]{3,20}$/i.test(form.username)) errs.username = '3–20 letters, numbers, dots or underscores'
    if (form.website && !/^https?:\/\/.+\..+/.test(form.website)) errs.website = 'Start with http:// or https://'
    setErrors(errs)
    if (Object.keys(errs).length) return
    updateProfile({ ...form, name: form.name.trim(), bio: form.bio.trim(), online: form.settings.showOnline })
    showToast('Profile updated')
    onClose()
  }

  return (
    <Modal
      title="Edit profile"
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save}>Save changes</button>
        </>
      }
    >
      <form onSubmit={save} className="edit-form">
        <div className="edit-cover" style={{ backgroundImage: `url(${form.cover})` }}>
          <button type="button" className="btn btn-light btn-sm" onClick={() => coverInput.current.click()}><FiCamera /> Change cover</button>
          <div className="edit-avatar">
            <Avatar user={{ name: form.name, avatar: form.avatar }} size={96} ring />
            <button type="button" className="icon-btn camera" onClick={() => avatarInput.current.click()} aria-label="Change profile picture"><FiCamera /></button>
          </div>
        </div>
        <input ref={coverInput} type="file" accept="image/*" hidden onChange={pickImage('cover', 1400)} />
        <input ref={avatarInput} type="file" accept="image/*" hidden onChange={pickImage('avatar', 400)} />

        <h4 className="form-section">Personal information</h4>
        <div className="form-grid">
          <label>Full name<input value={form.name} onChange={set('name')} maxLength={40} />{errors.name && <span className="error">{errors.name}</span>}</label>
          <label>Username<input value={form.username} onChange={set('username')} maxLength={20} />{errors.username && <span className="error">{errors.username}</span>}</label>
          <label>Location<input value={form.location} onChange={set('location')} maxLength={40} /></label>
          <label>Website<input value={form.website} onChange={set('website')} placeholder="https://" />{errors.website && <span className="error">{errors.website}</span>}</label>
          <label className="span-2">Bio<textarea rows={3} value={form.bio} onChange={set('bio')} maxLength={160} /><small className="muted">{form.bio.length}/160</small></label>
        </div>

        <h4 className="form-section">Profile settings</h4>
        <div className="switches">
          <label className="switch-row"><span><b>Private account</b><small>Only friends can see your posts</small></span><input type="checkbox" className="switch" checked={form.settings.privateAccount} onChange={setSetting('privateAccount')} /></label>
          <label className="switch-row"><span><b>Show online status</b><small>Let friends see when you’re active</small></span><input type="checkbox" className="switch" checked={form.settings.showOnline} onChange={setSetting('showOnline')} /></label>
          <label className="switch-row"><span><b>Email notifications</b><small>Get a summary of activity by email</small></span><input type="checkbox" className="switch" checked={form.settings.emailNotifications} onChange={setSetting('emailNotifications')} /></label>
        </div>
      </form>
    </Modal>
  )
}
