import { useRef, useState } from 'react'
import { FiImage, FiVideo, FiSmile, FiX, FiSend } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { Avatar } from './ui'
import { imageFileToDataURL } from '../utils'

const EMOJIS = ['😀', '😂', '😍', '🥳', '😎', '🔥', '❤️', '👍', '🙏', '🎉', '✨', '🚀']

export default function CreatePost() {
  const { me, state, addPost, showToast } = useApp()
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const [video, setVideo] = useState(null)
  const [groupId, setGroupId] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const imgInput = useRef(null)
  const vidInput = useRef(null)
  const textRef = useRef(null)

  const myGroups = state.groups.filter((g) => state.joinedGroups.includes(g.id))
  const canPost = text.trim() || image || video

  const onImage = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return showToast('Please choose an image file', 'error')
    setBusy(true)
    try {
      setImage(await imageFileToDataURL(file))
      setVideo(null)
    } catch {
      showToast('Could not read that image', 'error')
    } finally {
      setBusy(false)
    }
  }

  const onVideo = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('video/')) return showToast('Please choose a video file', 'error')
    if (file.size > 50 * 1024 * 1024) return showToast('Video must be under 50 MB', 'error')
    setVideo(URL.createObjectURL(file))
    setImage(null)
  }

  const addEmoji = (em) => {
    setText((t) => t + em)
    setEmojiOpen(false)
    textRef.current?.focus()
  }

  const submit = (e) => {
    e.preventDefault()
    if (!canPost) return showToast('Write something or add a photo/video', 'error')
    addPost({ text: text.trim(), image, video, groupId })
    setText('')
    setImage(null)
    setVideo(null)
    setGroupId('')
  }

  return (
    <form className="card create-post" onSubmit={submit}>
      <div className="create-top">
        <Avatar user={me} size={44} />
        <textarea
          ref={textRef}
          rows={text.length > 80 ? 4 : 2}
          placeholder={`What's on your mind, ${me.name.split(' ')[0]}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && submit(e)}
          maxLength={1000}
        />
      </div>

      {(image || video || busy) && (
        <div className="media-preview">
          {busy && <div className="media-loading">Processing image…</div>}
          {image && <img src={image} alt="Selected" />}
          {video && <video src={video} controls />}
          {!busy && (
            <button type="button" className="media-remove" onClick={() => { setImage(null); setVideo(null) }} aria-label="Remove media">
              <FiX />
            </button>
          )}
        </div>
      )}

      <div className="create-bottom">
        <div className="create-tools">
          <button type="button" className="tool" onClick={() => imgInput.current.click()}>
            <FiImage className="c-green" /> <span>Photo</span>
          </button>
          <button type="button" className="tool" onClick={() => vidInput.current.click()}>
            <FiVideo className="c-red" /> <span>Video</span>
          </button>
          <div className="emoji-wrap">
            <button type="button" className="tool" onClick={() => setEmojiOpen((o) => !o)}>
              <FiSmile className="c-amber" /> <span>Feeling</span>
            </button>
            {emojiOpen && (
              <div className="emoji-pop">
                {EMOJIS.map((em) => (
                  <button type="button" key={em} onClick={() => addEmoji(em)}>{em}</button>
                ))}
              </div>
            )}
          </div>
          {myGroups.length > 0 && (
            <select className="post-to" value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Post to">
              <option value="">Post to: My feed</option>
              {myGroups.map((g) => <option key={g.id} value={g.id}>Post to: {g.name}</option>)}
            </select>
          )}
        </div>
        <button className="btn btn-primary" type="submit" disabled={!canPost || busy}>
          <FiSend /> Post
        </button>
      </div>

      <input ref={imgInput} type="file" accept="image/*" hidden onChange={onImage} />
      <input ref={vidInput} type="file" accept="video/*" hidden onChange={onVideo} />
    </form>
  )
}
