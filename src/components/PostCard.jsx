import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart, FiMessageCircle, FiShare2, FiMoreHorizontal, FiTrash2, FiLink, FiRepeat, FiSend, FiUsers, FiBookmark } from 'react-icons/fi'
import { FaHeart, FaBookmark } from 'react-icons/fa'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import { Avatar, Lightbox, MediaFrame, Modal, RichText, useClickOutside } from './ui'
import { timeAgo } from '../utils'

function PostHeader({ post, right }) {
  const { state, getUser } = useApp()
  const author = getUser(post.userId)
  const group = post.groupId && state.groups.find((g) => g.id === post.groupId)
  return (
    <div className="post-head">
      <Link to={`/profile/${author.id}`}><Avatar user={author} size={44} online={author.online && author.id !== ME} /></Link>
      <div className="post-meta">
        <div>
          <Link to={`/profile/${author.id}`} className="post-author">{author.name}</Link>
          {post.sharedId && <span className="muted"> shared a post</span>}
          {group && (
            <>
              <span className="muted"> ▸ </span>
              <Link to={`/search?q=${encodeURIComponent(group.name)}&tab=groups`} className="post-group"><FiUsers /> {group.name}</Link>
            </>
          )}
        </div>
        <Link to={`/post/${post.id}`} className="post-time" title={new Date(post.createdAt).toLocaleString()}>{timeAgo(post.createdAt)}</Link>
      </div>
      {right}
    </div>
  )
}

function PostBody({ post }) {
  const [viewing, setViewing] = useState(false)
  return (
    <>
      {post.text && <p className="post-text"><RichText text={post.text} /></p>}
      {post.image && <MediaFrame src={post.image} alt="Post attachment" onOpen={() => setViewing(true)} />}
      {viewing && <Lightbox src={post.image} caption={post.text} onClose={() => setViewing(false)} />}
      {post.video && <video className="post-media" src={post.video} controls preload="metadata" />}
    </>
  )
}

export default function PostCard({ post, expanded = false }) {
  const { state, getUser, toggleLike, addComment, sharePost, deletePost, toggleSave, showToast } = useApp()
  const [showComments, setShowComments] = useState(expanded)
  const [showAll, setShowAll] = useState(expanded)
  const [comment, setComment] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [shareModal, setShareModal] = useState(false)
  const [shareText, setShareText] = useState('')
  const [pop, setPop] = useState(false)
  const inputRef = useRef(null)
  const menuRef = useRef(null)
  const shareRef = useRef(null)
  useClickOutside(menuRef, useCallback(() => setMenuOpen(false), []), menuOpen)
  useClickOutside(shareRef, useCallback(() => setShareOpen(false), []), shareOpen)

  const original = post.sharedId ? state.posts.find((p) => p.id === post.sharedId) : null
  const liked = post.likes.includes(ME)
  const saved = state.saved.includes(post.id)
  const likeCount = (post.likeBase || 0) + post.likes.length
  const visibleComments = showAll ? post.comments : post.comments.slice(-2)

  const like = () => {
    if (!liked) {
      setPop(true)
      setTimeout(() => setPop(false), 400)
    }
    toggleLike(post.id)
  }

  const openComments = () => {
    setShowComments(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const submitComment = (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    addComment(post.id, comment.trim())
    setComment('')
    setShowAll(true)
  }

  const copyLink = async () => {
    setShareOpen(false)
    setMenuOpen(false)
    const url = `${window.location.origin}${import.meta.env.BASE_URL}post/${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      showToast('Link copied to clipboard')
    } catch {
      showToast(url, 'info')
    }
  }

  const confirmShare = () => {
    sharePost(post.id, shareText.trim())
    setShareModal(false)
    setShareText('')
  }

  return (
    <article className="card post">
      <PostHeader
        post={post}
        right={
          <div className="post-head-actions">
            {saved && <span className="saved-flag" title="Saved"><FaBookmark /></span>}
            <div className="menu-wrap" ref={menuRef}>
              <button className="icon-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Post options" aria-expanded={menuOpen}><FiMoreHorizontal /></button>
              {menuOpen && (
                <div className="menu">
                  <button onClick={() => { setMenuOpen(false); toggleSave(post.id) }}>
                    {saved ? <FaBookmark className="c-primary" /> : <FiBookmark />} {saved ? 'Remove from saved' : 'Save post'}
                  </button>
                  <button onClick={copyLink}><FiLink /> Copy link</button>
                  {post.userId === ME && (
                    <>
                      <div className="menu-sep" />
                      <button className="danger" onClick={() => { setMenuOpen(false); deletePost(post.id) }}><FiTrash2 /> Delete post</button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        }
      />

      <PostBody post={post} />

      {post.sharedId && (
        <div className="shared-post">
          {original ? (
            <>
              <PostHeader post={original} />
              <PostBody post={original} />
            </>
          ) : (
            <p className="muted">This post is no longer available.</p>
          )}
        </div>
      )}

      <div className="post-stats">
        <span>
          {likeCount > 0 && <><span className="like-bubble"><FaHeart /></span> {liked ? (likeCount > 1 ? `You and ${likeCount - 1} others` : 'You') : likeCount}</>}
        </span>
        <span>
          <button className="link-btn" onClick={() => setShowComments((s) => !s)}>{post.comments.length} comments</button>
          {!post.sharedId && <> · {post.shares || 0} shares</>}
        </span>
      </div>

      <div className="post-actions">
        <button className={`action ${liked ? 'liked' : ''} ${pop ? 'pop' : ''}`} onClick={like} aria-pressed={liked}>
          {liked ? <FaHeart /> : <FiHeart />} <span>Like</span>
        </button>
        <button className="action" onClick={openComments}><FiMessageCircle /> <span>Comment</span></button>
        <div className="menu-wrap action-wrap" ref={shareRef}>
          <button className="action" onClick={() => setShareOpen((o) => !o)}><FiShare2 /> <span>Share</span></button>
          {shareOpen && (
            <div className="menu menu-up">
              <button onClick={() => { setShareOpen(false); setShareModal(true) }}><FiRepeat /> Share to your feed</button>
              <button onClick={copyLink}><FiLink /> Copy link</button>
            </div>
          )}
        </div>
      </div>

      {showComments && (
        <div className="comments">
          {post.comments.length > 2 && !showAll && (
            <button className="link-btn" onClick={() => setShowAll(true)}>View all {post.comments.length} comments</button>
          )}
          {visibleComments.map((c) => {
            const u = getUser(c.userId)
            return (
              <div className="comment" key={c.id}>
                <Link to={`/profile/${u.id}`}><Avatar user={u} size={32} /></Link>
                <div>
                  <div className="comment-bubble">
                    <Link to={`/profile/${u.id}`}><b>{u.name}</b></Link>
                    <p><RichText text={c.text} /></p>
                  </div>
                  <small className="muted">{timeAgo(c.createdAt)}</small>
                </div>
              </div>
            )
          })}
          <form className="comment-form" onSubmit={submitComment}>
            <Avatar user={getUser(ME)} size={32} />
            <input ref={inputRef} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" maxLength={500} />
            <button className="icon-btn primary" disabled={!comment.trim()} aria-label="Send comment"><FiSend /></button>
          </form>
        </div>
      )}

      {shareModal && (
        <Modal
          title="Share post"
          onClose={() => setShareModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShareModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmShare}><FiRepeat /> Share now</button>
            </>
          }
        >
          <textarea rows={3} placeholder="Say something about this…" value={shareText} onChange={(e) => setShareText(e.target.value)} autoFocus />
          <div className="shared-post">
            <PostHeader post={original || post} />
            <PostBody post={original || post} />
          </div>
        </Modal>
      )}
    </article>
  )
}
