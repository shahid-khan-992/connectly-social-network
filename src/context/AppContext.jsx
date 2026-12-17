import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createInitialState, ME, cannedReplies } from '../data'
import { uid } from '../utils'

const STORAGE_KEY = 'connectly-state-v1'
const AppContext = createContext(null)

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const makeNotif = (fields) => ({ id: uid(), createdAt: Date.now(), read: false, ...fields })

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      saved.users = saved.users?.map((u) =>
        u.id === ME && u.name === 'Kartik' ? { ...u, name: 'Shahid', username: 'shahid' } : u
      )
      return { ...createInitialState(), ...saved }
    }
  } catch {
    /* ignore corrupted storage */
  }
  return createInitialState()
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toasts, setToasts] = useState([])
  const [typing, setTyping] = useState(null) // { convId, userId }
  const stateRef = useRef(state)
  stateRef.current = state
  const activeConvRef = useRef(null)
  const storageWarned = useRef(false)

  // ---------- persistence & theme ----------
  useEffect(() => {
    try {
      // Uploaded videos are blob: URLs that die on reload, so don't store them.
      const clean = {
        ...state,
        posts: state.posts.map((p) => (p.video?.startsWith('blob:') ? { ...p, video: null } : p)),
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean))
    } catch {
      if (!storageWarned.current) {
        storageWarned.current = true
        console.warn('Storage is full: latest changes will not survive a refresh.')
      }
    }
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  // ---------- helpers ----------
  const showToast = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  const getUser = useCallback(
    (id) => state.users.find((u) => u.id === id) || { id, name: 'Unknown user', username: 'unknown' },
    [state.users]
  )

  const update = (fn) => setState((s) => ({ ...s, ...fn(s) }))

  // ---------- live activity: a friend occasionally likes one of your posts ----------
  // Kept slow (every ~3 min) and paused while the tab is hidden so it never feels spammy.
  useEffect(() => {
    if (!state.isLoggedIn) return
    const timer = setInterval(() => {
      if (document.hidden) return
      const s = stateRef.current
      const mine = s.posts.filter((p) => p.userId === ME)
      if (!mine.length || !s.friends.length) return
      const post = pick(mine)
      const friend = pick(s.friends)
      if (post.likes.includes(friend)) return
      const notif = makeNotif({
        type: 'like', fromId: friend, text: 'liked your post',
        preview: post.text?.slice(0, 50) || 'your photo', link: `/post/${post.id}`,
      })
      setState((st) => ({
        ...st,
        posts: st.posts.map((p) => (p.id === post.id ? { ...p, likes: [...p.likes, friend] } : p)),
        notifications: [notif, ...st.notifications],
      }))
    }, 180000)
    return () => clearInterval(timer)
  }, [state.isLoggedIn])

  // ---------- auth & settings ----------
  const login = () => update(() => ({ isLoggedIn: true }))
  const logout = () => update(() => ({ isLoggedIn: false }))
  const toggleTheme = () => update((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' }))
  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY)
    setState(createInitialState())
    showToast('Demo data has been reset')
  }

  const updateProfile = (fields) =>
    update((s) => ({ users: s.users.map((u) => (u.id === ME ? { ...u, ...fields } : u)) }))

  // ---------- posts ----------
  const addPost = ({ text, image, video, groupId }) => {
    const post = {
      id: uid(), userId: ME, text, image: image || null, video: video || null, groupId: groupId || null,
      createdAt: Date.now(), likeBase: 0, likes: [], comments: [], shares: 0,
    }
    update((s) => ({ posts: [post, ...s.posts] }))
    showToast('Your post is live!')
  }

  const toggleSave = (id) => {
    const saved = stateRef.current.saved.includes(id)
    update((s) => ({ saved: saved ? s.saved.filter((x) => x !== id) : [id, ...s.saved] }))
    showToast(saved ? 'Removed from saved' : 'Post saved', saved ? 'info' : 'success')
  }

  const deletePost = (id) => {
    update((s) => ({ posts: s.posts.filter((p) => p.id !== id), saved: s.saved.filter((x) => x !== id) }))
    showToast('Post deleted')
  }

  const toggleLike = (id) =>
    update((s) => ({
      posts: s.posts.map((p) =>
        p.id !== id ? p : { ...p, likes: p.likes.includes(ME) ? p.likes.filter((x) => x !== ME) : [...p.likes, ME] }
      ),
    }))

  const addComment = (id, text) =>
    update((s) => ({
      posts: s.posts.map((p) =>
        p.id !== id ? p : { ...p, comments: [...p.comments, { id: uid(), userId: ME, text, createdAt: Date.now() }] }
      ),
    }))

  const sharePost = (id, text = '') => {
    const target = stateRef.current.posts.find((p) => p.id === id)
    const originalId = target?.sharedId || id
    const post = {
      id: uid(), userId: ME, text, sharedId: originalId, createdAt: Date.now(),
      likeBase: 0, likes: [], comments: [], shares: 0,
    }
    update((s) => ({
      posts: [post, ...s.posts.map((p) => (p.id === originalId ? { ...p, shares: (p.shares || 0) + 1 } : p))],
    }))
    showToast('Shared to your feed')
  }

  // ---------- friends ----------
  const sendFriendRequest = (id) => {
    update((s) => ({ sentRequests: [...s.sentRequests, id] }))
    showToast(`Friend request sent to ${getUser(id).name}`)
    // Simulate the other person accepting a few seconds later.
    setTimeout(() => {
      if (!stateRef.current.sentRequests.includes(id)) return
      update((s) => ({
        sentRequests: s.sentRequests.filter((x) => x !== id),
        friends: [...s.friends, id],
        notifications: [
          makeNotif({ type: 'friend_accept', fromId: id, text: 'accepted your friend request', link: `/profile/${id}` }),
          ...s.notifications,
        ],
      }))
    }, 4000)
  }

  const cancelFriendRequest = (id) => update((s) => ({ sentRequests: s.sentRequests.filter((x) => x !== id) }))

  const resolveRequestNotifs = (s, id, handled) =>
    s.notifications.map((n) => (n.type === 'friend_request' && n.fromId === id ? { ...n, read: true, handled } : n))

  const acceptRequest = (id) => {
    update((s) => ({
      requests: s.requests.filter((x) => x !== id),
      friends: s.friends.includes(id) ? s.friends : [...s.friends, id],
      notifications: resolveRequestNotifs(s, id, 'accepted'),
    }))
    showToast(`You and ${getUser(id).name} are now friends`)
  }

  const declineRequest = (id) => {
    update((s) => ({
      requests: s.requests.filter((x) => x !== id),
      notifications: resolveRequestNotifs(s, id, 'declined'),
    }))
    showToast('Request declined', 'info')
  }

  const unfriend = (id) => {
    update((s) => ({ friends: s.friends.filter((x) => x !== id) }))
    showToast(`Removed ${getUser(id).name} from friends`, 'info')
  }

  // ---------- groups ----------
  const toggleGroup = (id) => {
    const joined = stateRef.current.joinedGroups.includes(id)
    update((s) => ({
      joinedGroups: joined ? s.joinedGroups.filter((x) => x !== id) : [...s.joinedGroups, id],
      groups: s.groups.map((g) => (g.id === id ? { ...g, members: g.members + (joined ? -1 : 1) } : g)),
    }))
    showToast(joined ? 'You left the group' : 'Joined group! Its posts now appear in your feed')
  }

  // ---------- messages ----------
  const addConversation = (conv) => {
    stateRef.current = { ...stateRef.current, conversations: [conv, ...stateRef.current.conversations] }
    update((s) => ({ conversations: [conv, ...s.conversations] }))
    return conv.id
  }

  const openDirectChat = (userId) => {
    const existing = stateRef.current.conversations.find((c) => !c.isGroup && c.members.includes(userId))
    if (existing) return existing.id
    return addConversation({ id: uid(), isGroup: false, members: [ME, userId], messages: [], unread: 0, createdAt: Date.now() })
  }

  const createGroupChat = (name, memberIds) => {
    const id = addConversation({
      id: uid(), isGroup: true, name, members: [ME, ...memberIds], unread: 0, createdAt: Date.now(),
      messages: [{ id: uid(), senderId: 'system', text: `${getUser(ME).name} created the group “${name}”`, createdAt: Date.now() }],
    })
    showToast('Group chat created')
    return id
  }

  const setActiveConversation = (id) => {
    activeConvRef.current = id
    if (!id) return
    update((s) => ({
      conversations: s.conversations.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c)),
      notifications: s.notifications.map((n) =>
        n.type === 'message' && n.link === `/messages?c=${id}` && !n.read ? { ...n, read: true } : n
      ),
    }))
  }

  const sendMessage = (convId, text) => {
    const msg = { id: uid(), senderId: ME, text, createdAt: Date.now() }
    update((s) => ({ conversations: s.conversations.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, msg] } : c)) }))

    // Simulated reply so the chat feels alive.
    const conv = stateRef.current.conversations.find((c) => c.id === convId)
    const others = conv?.members.filter((id) => id !== ME) || []
    if (!others.length) return
    const replier = pick(others)
    setTimeout(() => setTyping({ convId, userId: replier }), 700)
    setTimeout(() => {
      setTyping((t) => (t?.convId === convId ? null : t))
      const reply = { id: uid(), senderId: replier, text: pick(cannedReplies), createdAt: Date.now() }
      const active = activeConvRef.current === convId
      update((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === convId ? { ...c, messages: [...c.messages, reply], unread: active ? 0 : (c.unread || 0) + 1 } : c
        ),
        notifications: active
          ? s.notifications
          : [makeNotif({ type: 'message', fromId: replier, text: 'sent you a message', preview: reply.text, link: `/messages?c=${convId}` }), ...s.notifications],
      }))
    }, 2200 + Math.random() * 1500)
  }

  // ---------- notifications ----------
  const markNotificationRead = (id) =>
    update((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))
  const markAllNotificationsRead = () => {
    update((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }))
    showToast('All notifications marked as read')
  }
  const deleteNotification = (id) => update((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) }))

  const value = {
    state, me: getUser(ME), getUser, toasts, typing, showToast,
    unreadNotifications: state.notifications.filter((n) => !n.read).length,
    unreadMessages: state.conversations.reduce((sum, c) => sum + (c.unread || 0), 0),
    login, logout, toggleTheme, resetDemo, updateProfile,
    addPost, deletePost, toggleSave, toggleLike, addComment, sharePost,
    sendFriendRequest, cancelFriendRequest, acceptRequest, declineRequest, unfriend,
    toggleGroup,
    openDirectChat, createGroupChat, setActiveConversation, sendMessage,
    markNotificationRead, markAllNotificationsRead, deleteNotification,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
