import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiSearch, FiUsers, FiFileText, FiUser } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import PostCard from '../components/PostCard'
import { Avatar, EmptyState, FriendButton } from '../components/ui'
import { compact } from '../utils'

export default function Search() {
  const { state, toggleGroup } = useApp()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const tab = params.get('tab') || 'all'
  const term = q.trim().toLowerCase()

  const results = useMemo(() => {
    const has = (s = '') => s.toLowerCase().includes(term)
    return {
      people: state.users.filter((u) => u.id !== ME && (!term || has(u.name) || has(u.username) || has(u.location))),
      posts: term ? state.posts.filter((p) => has(p.text)).sort((a, b) => b.createdAt - a.createdAt) : [],
      groups: state.groups.filter((g) => !term || has(g.name) || has(g.description)),
    }
  }, [state.users, state.posts, state.groups, term])

  const setTab = (t) => setParams({ q, tab: t })
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'people', label: 'People', count: results.people.length },
    { key: 'posts', label: 'Posts', count: results.posts.length },
    { key: 'groups', label: 'Groups', count: results.groups.length },
  ]
  const show = (k) => tab === 'all' || tab === k
  const limit = (arr) => (tab === 'all' ? arr.slice(0, 4) : arr)
  const nothing = !results.people.length && !results.posts.length && !results.groups.length

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>{term ? <>Results for “{q}”</> : 'Discover'}</h1>
          <p className="muted">Search people, posts and groups across Connectly.</p>
        </div>
      </div>

      <form className="input-icon big" onSubmit={(e) => { e.preventDefault(); setParams({ q: e.target.q.value, tab }) }}>
        <FiSearch />
        <input name="q" defaultValue={q} key={q} placeholder="Search…" />
      </form>

      <div className="chip-tabs">
        {tabs.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
            {t.label} {t.count !== undefined && <span className="pill">{t.count}</span>}
          </button>
        ))}
      </div>

      {nothing && <div className="card"><EmptyState icon={<FiSearch />} title="No results" text="Try different keywords or a #hashtag." /></div>}

      {show('people') && results.people.length > 0 && (
        <section className="card">
          <div className="widget-title-row">
            <h3 className="card-title"><FiUser /> People</h3>
            {tab === 'all' && results.people.length > 4 && <button className="link-btn link-sm" onClick={() => setTab('people')}>See all</button>}
          </div>
          {limit(results.people).map((u) => (
            <div className="friend-row" key={u.id}>
              <Link to={`/profile/${u.id}`}><Avatar user={u} size={52} online={u.online} /></Link>
              <div className="mini-user-info">
                <Link to={`/profile/${u.id}`}><b>{u.name}</b></Link>
                <small>@{u.username} · {u.location}</small>
              </div>
              <FriendButton userId={u.id} small />
            </div>
          ))}
        </section>
      )}

      {show('groups') && results.groups.length > 0 && (
        <section className="card">
          <div className="widget-title-row">
            <h3 className="card-title"><FiUsers /> Groups</h3>
            {tab === 'all' && results.groups.length > 4 && <button className="link-btn link-sm" onClick={() => setTab('groups')}>See all</button>}
          </div>
          {limit(results.groups).map((g) => {
            const joined = state.joinedGroups.includes(g.id)
            return (
              <div className="friend-row" key={g.id}>
                <img className="group-thumb lg" src={g.image} alt="" />
                <div className="mini-user-info">
                  <b>{g.name}</b>
                  <small>{compact(g.members)} members · {g.description}</small>
                </div>
                <button className={`btn btn-sm ${joined ? 'btn-soft' : 'btn-primary'}`} onClick={() => toggleGroup(g.id)}>{joined ? 'Joined ✓' : 'Join'}</button>
              </div>
            )
          })}
        </section>
      )}

      {show('posts') && results.posts.length > 0 && (
        <section>
          <h3 className="section-label"><FiFileText /> Posts</h3>
          {limit(results.posts).map((p) => <PostCard key={p.id} post={p} />)}
          {tab === 'all' && results.posts.length > 4 && <button className="btn btn-soft btn-block" onClick={() => setTab('posts')}>See all {results.posts.length} posts</button>}
        </section>
      )}
    </div>
  )
}
