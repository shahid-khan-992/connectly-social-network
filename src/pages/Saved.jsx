import { Link } from 'react-router-dom'
import { FiBookmark } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import PostCard from '../components/PostCard'
import { EmptyState } from '../components/ui'

export default function Saved() {
  const { state } = useApp()
  const posts = state.saved.map((id) => state.posts.find((p) => p.id === id)).filter(Boolean)

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>Saved posts</h1>
          <p className="muted">Posts you saved to come back to later. Only you can see this list.</p>
        </div>
      </div>
      {posts.length === 0 ? (
        <div className="card">
          <EmptyState icon={<FiBookmark />} title="Nothing saved yet" text="Use the ••• menu on any post and choose “Save post”.">
            <Link to="/" className="btn btn-primary">Browse your feed</Link>
          </EmptyState>
        </div>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} />)
      )}
    </div>
  )
}
