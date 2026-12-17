import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiFileText } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import PostCard from '../components/PostCard'
import { EmptyState } from '../components/ui'

export default function PostDetail() {
  const { id } = useParams()
  const { state } = useApp()
  const navigate = useNavigate()
  const post = state.posts.find((p) => p.id === id)

  return (
    <div className="page narrow">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}><FiArrowLeft /> Back</button>
      {post ? (
        <PostCard key={post.id} post={post} expanded />
      ) : (
        <div className="card">
          <EmptyState icon={<FiFileText />} title="Post not found" text="It may have been deleted.">
            <Link to="/" className="btn btn-primary">Go to feed</Link>
          </EmptyState>
        </div>
      )}
    </div>
  )
}
