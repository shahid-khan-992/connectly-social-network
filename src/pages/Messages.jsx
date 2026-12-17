import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiSearch, FiSend, FiPlus, FiArrowLeft, FiUsers, FiMessageSquare, FiSmile, FiCheck } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { ME } from '../data'
import { Avatar, EmptyState, Modal } from '../components/ui'
import { clockTime, timeAgo } from '../utils'

const QUICK_EMOJI = ['😀', '😂', '😍', '👍', '🙏', '🎉', '❤️', '🔥']

export default function Messages() {
  const { state, getUser, typing, sendMessage, setActiveConversation } = useApp()
  const [params, setParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState(() => params.get('c') || (window.innerWidth > 860 ? latestId(state.conversations) : null))
  const [filter, setFilter] = useState('')
  const [text, setText] = useState('')
  const [showNew, setShowNew] = useState(params.get('new') === '1')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  // Deep links: /messages?c=<id> and /messages?new=1
  useEffect(() => {
    const c = params.get('c')
    if (c) setSelectedId(c)
    if (params.get('new') === '1') setShowNew(true)
    if (c || params.get('new')) setParams({}, { replace: true })
  }, [params, setParams])

  useEffect(() => {
    setActiveConversation(selectedId)
    return () => setActiveConversation(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const conversations = useMemo(() => {
    const title = (c) => (c.isGroup ? c.name : getUser(c.members.find((m) => m !== ME)).name)
    return [...state.conversations]
      .sort((a, b) => lastAt(b) - lastAt(a))
      .map((c) => ({ ...c, title: title(c) }))
      .filter((c) => c.title.toLowerCase().includes(filter.toLowerCase()))
  }, [state.conversations, filter, getUser])

  const active = state.conversations.find((c) => c.id === selectedId)
  const other = active && !active.isGroup ? getUser(active.members.find((m) => m !== ME)) : null
  const isTyping = typing && typing.convId === selectedId

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [active?.messages.length, isTyping, selectedId])

  useEffect(() => {
    if (selectedId) inputRef.current?.focus()
  }, [selectedId])

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim() || !active) return
    sendMessage(active.id, text.trim())
    setText('')
    setEmojiOpen(false)
  }

  return (
    <div className="page">
      <div className={`card chat-shell ${selectedId ? 'has-active' : ''}`}>
        {/* Conversation list */}
        <aside className="chat-list">
          <div className="chat-list-head">
            <h2>Messages</h2>
            <button className="icon-btn primary" onClick={() => setShowNew(true)} title="New chat or group" aria-label="New chat or group"><FiPlus /></button>
          </div>
          <div className="input-icon">
            <FiSearch />
            <input placeholder="Search conversations…" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
          <div className="conv-items">
            {conversations.length === 0 && <p className="muted pad">No conversations found.</p>}
            {conversations.map((c) => {
              const last = c.messages[c.messages.length - 1]
              const u = c.isGroup ? null : getUser(c.members.find((m) => m !== ME))
              return (
                <button key={c.id} className={`conv ${c.id === selectedId ? 'active' : ''} ${c.unread ? 'unread' : ''}`} onClick={() => setSelectedId(c.id)}>
                  {c.isGroup ? <GroupAvatar members={c.members} /> : <Avatar user={u} size={46} online={u.online} />}
                  <div className="conv-info">
                    <div className="conv-top">
                      <b>{c.title}</b>
                      <small>{last ? timeAgo(last.createdAt) : ''}</small>
                    </div>
                    <div className="conv-bottom">
                      <span className="clamp-1">
                        {typing?.convId === c.id ? <i className="c-primary">typing…</i> : last ? `${last.senderId === ME ? 'You: ' : c.isGroup && last.senderId !== 'system' ? getUser(last.senderId).name.split(' ')[0] + ': ' : ''}${last.text}` : 'Say hi 👋'}
                      </span>
                      {c.unread > 0 && <span className="badge static">{c.unread}</span>}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        {/* Active chat */}
        <section className="chat-main">
          {!active ? (
            <EmptyState icon={<FiMessageSquare />} title="Your messages" text="Select a conversation or start a new one.">
              <button className="btn btn-primary" onClick={() => setShowNew(true)}><FiPlus /> New message</button>
            </EmptyState>
          ) : (
            <>
              <header className="chat-head">
                <button className="icon-btn back" onClick={() => setSelectedId(null)} aria-label="Back to conversations"><FiArrowLeft /></button>
                {active.isGroup ? <GroupAvatar members={active.members} /> : <Link to={`/profile/${other.id}`}><Avatar user={other} size={42} online={other.online} /></Link>}
                <div className="chat-head-info">
                  {active.isGroup ? <b>{active.name}</b> : <Link to={`/profile/${other.id}`}><b>{other.name}</b></Link>}
                  <small className="muted">
                    {active.isGroup
                      ? `${active.members.length} members · ${active.members.map((m) => (m === ME ? 'You' : getUser(m).name.split(' ')[0])).join(', ')}`
                      : other.online ? 'Active now' : 'Offline'}
                  </small>
                </div>
              </header>

              <div className="chat-body">
                {active.messages.length === 0 && <p className="chat-empty">No messages yet. Say hello 👋</p>}
                {active.messages.map((m, i) => {
                  const prev = active.messages[i - 1]
                  const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString()
                  const divider = newDay && <div className="chat-day"><span>{dayLabel(m.createdAt)}</span></div>
                  if (m.senderId === 'system') return <Fragment key={m.id}>{divider}<div className="chat-system">{m.text}</div></Fragment>
                  const mine = m.senderId === ME
                  const showName = active.isGroup && !mine && prev?.senderId !== m.senderId
                  const sender = getUser(m.senderId)
                  return (
                    <Fragment key={m.id}>
                    {divider}
                    <div className={`bubble-row ${mine ? 'mine' : ''}`}>
                      {!mine && active.isGroup && (prev?.senderId !== m.senderId ? <Avatar user={sender} size={28} /> : <span className="avatar-spacer" />)}
                      <div className="bubble">
                        {showName && <span className="bubble-name">{sender.name}</span>}
                        {m.text}
                        <span className="bubble-time">{clockTime(m.createdAt)} {mine && <FiCheck />}</span>
                      </div>
                    </div>
                    </Fragment>
                  )
                })}
                {isTyping && (
                  <div className="bubble-row">
                    {active.isGroup && <Avatar user={getUser(typing.userId)} size={28} />}
                    <div className="bubble typing-bubble" aria-label={`${getUser(typing.userId).name} is typing`}>
                      <span /><span /><span />
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <form className="chat-input" onSubmit={submit}>
                <div className="emoji-wrap">
                  <button type="button" className="icon-btn" onClick={() => setEmojiOpen((o) => !o)} aria-label="Emoji"><FiSmile /></button>
                  {emojiOpen && (
                    <div className="emoji-pop up">
                      {QUICK_EMOJI.map((em) => (
                        <button type="button" key={em} onClick={() => { setText((t) => t + em); inputRef.current?.focus() }}>{em}</button>
                      ))}
                    </div>
                  )}
                </div>
                <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" maxLength={1000} />
                <button className="btn btn-primary" disabled={!text.trim()}><FiSend /> <span className="hide-sm">Send</span></button>
              </form>
            </>
          )}
        </section>
      </div>

      {showNew && <NewChatModal onClose={() => setShowNew(false)} onCreated={(id) => { setSelectedId(id); setShowNew(false) }} />}
    </div>
  )
}

function dayLabel(ts) {
  const d = new Date(ts)
  const today = new Date()
  const yesterday = new Date(Date.now() - 864e5)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })
}

const lastAt = (c) => c.messages[c.messages.length - 1]?.createdAt || c.createdAt
const latestId = (convs) => [...convs].sort((a, b) => lastAt(b) - lastAt(a))[0]?.id || null

function GroupAvatar({ members }) {
  const { getUser } = useApp()
  const shown = members.filter((m) => m !== ME).slice(0, 2).map(getUser)
  return (
    <span className="group-avatar">
      {shown.map((u) => <Avatar key={u.id} user={u} size={32} />)}
    </span>
  )
}

function NewChatModal({ onClose, onCreated }) {
  const { state, getUser, openDirectChat, createGroupChat, showToast } = useApp()
  const [selected, setSelected] = useState([])
  const [name, setName] = useState('')
  const [q, setQ] = useState('')
  const friends = state.friends.map(getUser).filter((u) => u.name.toLowerCase().includes(q.toLowerCase()))
  const isGroup = selected.length > 1

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const create = () => {
    if (!selected.length) return showToast('Select at least one friend', 'error')
    if (isGroup) {
      if (!name.trim()) return showToast('Give your group a name', 'error')
      onCreated(createGroupChat(name.trim(), selected))
    } else {
      onCreated(openDirectChat(selected[0]))
    }
  }

  return (
    <Modal
      title={isGroup ? 'New group chat' : 'New message'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={create} disabled={!selected.length}>
            {isGroup ? <><FiUsers /> Create group</> : <><FiMessageSquare /> Start chat</>}
          </button>
        </>
      }
    >
      <p className="muted small-note">Pick one friend for a private chat, or several to create a group chat.</p>
      {isGroup && (
        <label className="field">Group name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Goa Trip 🌴" maxLength={40} autoFocus /></label>
      )}
      {selected.length > 0 && (
        <div className="chips">
          {selected.map((id) => (
            <button key={id} className="chip" onClick={() => toggle(id)}>{getUser(id).name} ×</button>
          ))}
        </div>
      )}
      <div className="input-icon">
        <FiSearch />
        <input placeholder="Search friends…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="pick-list">
        {friends.map((u) => (
          <label key={u.id} className={`pick ${selected.includes(u.id) ? 'on' : ''}`}>
            <Avatar user={u} size={38} online={u.online} />
            <span>{u.name}</span>
            <input type="checkbox" checked={selected.includes(u.id)} onChange={() => toggle(u.id)} />
          </label>
        ))}
        {friends.length === 0 && <p className="muted">No friends found.</p>}
      </div>
    </Modal>
  )
}
