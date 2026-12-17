import { useMemo, useState } from 'react'
import { FiInbox } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import Banner from '../components/Banner'
import CreatePost from '../components/CreatePost'
import PostCard from '../components/PostCard'
import { LeftSidebar, OnlineFriends, Suggestions, Trending } from '../components/Widgets'
import { EmptyState } from '../components/ui'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'friends', label: 'Friends' },
  { key: 'groups', label: 'Groups' },
]

export default function Home() {
  const { state } = useApp()
  const [tab, setTab] = useState('all')
  // The highlights banner can be hidden for the rest of the browser session.
  const [showBanner, setShowBanner] = useState(() => sessionStorage.getItem('hideBanner') !== '1')
  const hideBanner = () => { sessionStorage.setItem('hideBanner', '1'); setShowBanner(false) }

  const feed = useMemo(() => {
    const fromFriend = (p) => !p.groupId && (p.userId === ME || state.friends.includes(p.userId))
    const fromGroup = (p) => p.groupId && state.joinedGroups.includes(p.groupId)
    const filter = { all: (p) => fromFriend(p) || fromGroup(p), friends: fromFriend, groups: fromGroup }[tab]
    return state.posts.filter(filter).sort((a, b) => b.createdAt - a.createdAt)
  }, [state.posts, state.friends, state.joinedGroups, tab])

  return (
    <div className="layout-3">
      <aside className="col-left">
        <div className="sticky"><LeftSidebar /></div>
      </aside>

      <section className="col-center">
        {showBanner && <Banner onClose={hideBanner} />}
        <CreatePost />

        <div className="feed-tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {feed.length === 0 ? (
          <div className="card">
            <EmptyState icon={<FiInbox />} title="Nothing here yet" text="Add friends or join groups to fill your feed." />
          </div>
        ) : (
          feed.map((p) => <PostCard key={p.id} post={p} />)
        )}
      </section>

      <aside className="col-right">
        <div className="sticky">
          <Trending />
          <Suggestions />
          <OnlineFriends />
        </div>
      </aside>
    </div>
  )
}
