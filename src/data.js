// Seed data for the demo. Everything is stored in localStorage after first load,
// so changes (posts, likes, messages, profile edits…) survive a page refresh.

export const ME = 'u0'

const MIN = 60 * 1000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

const avatar = (n) => `https://i.pravatar.cc/200?img=${n}`
const cover = (seed) => `https://picsum.photos/seed/${seed}/1200/400`
const photo = (seed) => `https://picsum.photos/seed/${seed}/900/600`

export const cannedReplies = [
  'Haha, nice one 😄',
  'Sounds good to me!',
  'Sure, let’s do it 👍',
  'I’ll get back to you in a bit.',
  'Wow, really? Tell me more!',
  'Perfect, see you then.',
  'That’s awesome 🎉',
  'Okay, noted ✅',
]

export const featured = [
  {
    id: 'f1',
    tag: 'Announcement',
    title: 'Group chats are here!',
    text: 'Create a group with your friends and plan your next trip together.',
    image: 'https://picsum.photos/seed/connectly-groups/1400/500',
    cta: { label: 'Start a group chat', to: '/messages?new=1' },
  },
  {
    id: 'f2',
    tag: 'Featured',
    title: 'Travel Diaries: Monsoon Edition',
    text: 'The most loved travel stories from the community this week.',
    image: 'https://picsum.photos/seed/connectly-travel/1400/500',
    cta: { label: 'Explore #travel', to: '/search?q=%23travel' },
  },
  {
    id: 'f3',
    tag: 'Community',
    title: 'React Developers India just hit 12K members',
    text: 'Join the conversation, share your projects and learn together.',
    image: 'https://picsum.photos/seed/connectly-code/1400/500',
    cta: { label: 'View group', to: '/search?q=React%20Developers' },
  },
]

// Base popularity for hashtags; counts from real posts are added on top.
export const trendingSeed = {
  reactjs: 12400,
  travel: 9800,
  cricket: 8700,
  foodie: 6100,
  photography: 4300,
  webdev: 3900,
}

export function createInitialState() {
  const now = Date.now()

  const users = [
    {
      id: 'u0', name: 'Shahid', username: 'shahid', avatar: avatar(12), cover: cover('connectly-me'),
      bio: 'Web Developer · Love coding, music and travelling. Always learning something new.',
      location: 'Delhi, India', website: 'https://github.com', joined: 'January 2024', online: true,
      settings: { privateAccount: false, emailNotifications: true, showOnline: true },
    },
    { id: 'u1', name: 'Rahul Sharma', username: 'rahul.sharma', avatar: avatar(33), cover: cover('rahul'), bio: 'Frontend engineer · Cricket lover 🏏', location: 'Mumbai, India', joined: 'March 2023', online: true, mutual: 12, friendCount: 410 },
    { id: 'u2', name: 'Priya Verma', username: 'priya.v', avatar: avatar(47), cover: cover('priya'), bio: 'Traveller ✈️ | Photographer 📷', location: 'Bengaluru, India', joined: 'June 2022', online: false, mutual: 8, friendCount: 652 },
    { id: 'u3', name: 'Amit Kumar', username: 'amit.k', avatar: avatar(59), cover: cover('amit'), bio: 'Coffee first, code later ☕', location: 'Delhi, India', joined: 'August 2023', online: false, mutual: 3, friendCount: 198 },
    { id: 'u4', name: 'Neha Singh', username: 'neha.singh', avatar: avatar(45), cover: cover('neha'), bio: 'UI/UX designer. Making things pretty.', location: 'Pune, India', joined: 'February 2021', online: true, mutual: 15, friendCount: 780 },
    { id: 'u5', name: 'Rohit Mehta', username: 'rohit.m', avatar: avatar(60), cover: cover('rohit'), bio: 'Product manager · Weekend biker', location: 'Jaipur, India', joined: 'May 2022', online: true, mutual: 6, friendCount: 321 },
    { id: 'u6', name: 'Sneha Gupta', username: 'sneha.g', avatar: avatar(44), cover: cover('sneha'), bio: 'Foodie 🍜 | Blogger', location: 'Kolkata, India', joined: 'October 2023', online: true, mutual: 9, friendCount: 540 },
    { id: 'u7', name: 'Vikas Yadav', username: 'vikas.y', avatar: avatar(53), cover: cover('vikas'), bio: 'Backend dev. Node & Go.', location: 'Lucknow, India', joined: 'December 2022', online: false, mutual: 2, friendCount: 150 },
    { id: 'u8', name: 'Anjali Rao', username: 'anjali.rao', avatar: avatar(49), cover: cover('anjali'), bio: 'Data scientist · Bookworm 📚', location: 'Hyderabad, India', joined: 'April 2023', online: false, mutual: 11, friendCount: 402 },
    { id: 'u9', name: 'Arjun Nair', username: 'arjun.nair', avatar: avatar(68), cover: cover('arjun'), bio: 'Full-stack dev · Open source', location: 'Kochi, India', joined: 'July 2023', online: true, mutual: 4, friendCount: 275 },
    { id: 'u10', name: 'Kavya Iyer', username: 'kavya.iyer', avatar: avatar(26), cover: cover('kavya'), bio: 'Classical dancer & engineer', location: 'Chennai, India', joined: 'January 2024', online: false, mutual: 5, friendCount: 230 },
    { id: 'u11', name: 'Siddharth Jain', username: 'sid.jain', avatar: avatar(52), cover: cover('sid'), bio: 'Startup founder 🚀', location: 'Gurugram, India', joined: 'September 2022', online: false, mutual: 7, friendCount: 980 },
    { id: 'u12', name: 'Pooja Desai', username: 'pooja.d', avatar: avatar(29), cover: cover('pooja'), bio: 'Photographer | Nature lover', location: 'Ahmedabad, India', joined: 'March 2024', online: true, mutual: 2, friendCount: 167 },
    { id: 'u13', name: 'Manish Tiwari', username: 'manish.t', avatar: avatar(57), cover: cover('manish'), bio: 'Chef at heart 👨‍🍳', location: 'Delhi, India', joined: 'November 2023', online: false, mutual: 1, friendCount: 88 },
  ]

  const groups = [
    { id: 'g1', name: 'React Developers India', members: 12400, image: 'https://picsum.photos/seed/group-react/400/400', description: 'Share projects, ask questions and learn React together.' },
    { id: 'g2', name: 'Travel Diaries', members: 8930, image: 'https://picsum.photos/seed/group-travel/400/400', description: 'Stories and photos from travellers across India.' },
    { id: 'g3', name: 'Foodies of Delhi', members: 5120, image: 'https://picsum.photos/seed/group-food/400/400', description: 'Best places to eat in Delhi NCR.' },
    { id: 'g4', name: 'Photography Club', members: 3870, image: 'https://picsum.photos/seed/group-photo/400/400', description: 'Tips, critiques and weekly photo challenges.' },
  ]

  const c = (userId, text, ago) => ({ id: `cm${Math.random().toString(36).slice(2, 8)}`, userId, text, createdAt: now - ago })

  const posts = [
    {
      id: 'p1', userId: 'u1', createdAt: now - 2 * HOUR, likeBase: 22, likes: ['u2', 'u4'], shares: 3,
      text: 'Finally completed my first React project! Feeling happy 😊 #reactjs #webdev',
      comments: [c('u4', 'Congrats Rahul! 🎉 Share the link.', 90 * MIN), c('u3', 'Great work bro!', 60 * MIN)],
    },
    {
      id: 'p2', userId: 'u2', createdAt: now - 5 * HOUR, likeBase: 49, likes: ['u0', 'u6'], shares: 8,
      text: 'Weekend trip to Manali was amazing. Highly recommend it to everyone 🏔️ #travel',
      image: photo('manali-trip'),
      comments: [c('u0', 'Wow, these views are unreal!', 4 * HOUR), c('u6', 'Adding this to my list 😍', 3 * HOUR)],
    },
    {
      id: 'p3', userId: 'u9', groupId: 'g1', createdAt: now - 7 * HOUR, likeBase: 134, likes: [], shares: 21,
      text: 'Quick poll: what do you use for state management in 2026? Context + reducers, Zustand or Redux Toolkit? #reactjs',
      comments: [c('u1', 'Zustand for most apps, Context for small ones.', 6 * HOUR)],
    },
    {
      id: 'p4', userId: 'u4', createdAt: now - 20 * HOUR, likeBase: 37, likes: [], shares: 2,
      text: 'Weekend vibes 🎬 Watching short films all day.',
      video: 'https://www.w3schools.com/html/mov_bbb.mp4',
      comments: [],
    },
    {
      id: 'p5', userId: 'u3', createdAt: now - 1 * DAY - 2 * HOUR, likeBase: 8, likes: [], shares: 0,
      text: 'Anyone knows a good place for coffee near Connaught Place? ☕ #foodie',
      comments: [c('u6', 'Try Blue Tokai, you will love it.', 1 * DAY), c('u0', 'Second that!', 22 * HOUR)],
    },
    {
      id: 'p6', userId: 'u6', groupId: 'g2', createdAt: now - 1 * DAY - 6 * HOUR, likeBase: 210, likes: [], shares: 14,
      text: 'Sunrise at Tiger Hill, Darjeeling. Worth waking up at 3 AM for this 🌄 #travel #photography',
      image: photo('darjeeling-sunrise'),
      comments: [],
    },
    {
      id: 'p7', userId: 'u5', createdAt: now - 2 * DAY, likeBase: 63, likes: ['u0'], shares: 5,
      text: 'What a finish to the match last night! 🏏🔥 #cricket',
      image: photo('cricket-stadium'),
      comments: [c('u1', 'Best match of the season!', 1 * DAY)],
    },
    {
      id: 'p8', userId: 'u0', createdAt: now - 3 * DAY, likeBase: 18, likes: ['u1', 'u4'], shares: 1,
      text: 'Started learning React this month. It’s fun! #reactjs',
      comments: [c('u1', 'Welcome to the club 😄', 2 * DAY)],
    },
    {
      id: 'p9', userId: 'u0', createdAt: now - 7 * DAY, likeBase: 31, likes: ['u2'], shares: 0,
      text: 'Good morning everyone ☀️',
      image: photo('good-morning-sky'),
      comments: [],
    },
    {
      id: 'p10', userId: 'u13', groupId: 'g3', createdAt: now - 2 * DAY, likeBase: 88, likes: [], shares: 6,
      text: 'Tried the famous butter chicken at Moti Mahal today. Absolutely legendary 🍗 #foodie',
      image: photo('butter-chicken'),
      comments: [],
    },
  ]

  const m = (senderId, text, ago) => ({ id: `m${Math.random().toString(36).slice(2, 8)}`, senderId, text, createdAt: now - ago })

  const conversations = [
    {
      id: 'c1', isGroup: false, members: ['u0', 'u1'], unread: 0, createdAt: now - 3 * DAY,
      messages: [m('u1', 'Hey, are you coming tomorrow?', 50 * MIN), m('u0', 'Yes, what time?', 48 * MIN), m('u1', 'Around 11 am', 45 * MIN), m('u0', 'Ok see you tomorrow', 44 * MIN)],
    },
    {
      id: 'c2', isGroup: false, members: ['u0', 'u2'], unread: 2, createdAt: now - 5 * DAY,
      messages: [m('u0', 'The Manali pics look amazing!', 3 * HOUR), m('u2', 'Thank you 😊', 2 * HOUR + 10 * MIN), m('u2', 'Send me the photos you clicked too', 2 * HOUR)],
    },
    {
      id: 'c4', isGroup: true, name: 'College Gang 🎓', members: ['u0', 'u1', 'u4', 'u5'], unread: 0, createdAt: now - 10 * DAY,
      messages: [m('u4', 'Reunion plan this Saturday?', 6 * HOUR), m('u5', 'I’m in!', 5 * HOUR + 40 * MIN), m('u1', 'Same here 🙌', 5 * HOUR + 30 * MIN), m('u0', 'Count me in too', 5 * HOUR)],
    },
    {
      id: 'c3', isGroup: false, members: ['u0', 'u3'], unread: 0, createdAt: now - 6 * DAY,
      messages: [m('u3', 'Did you watch the new episode?', 1 * DAY + 2 * HOUR), m('u0', 'Yes! That ending 😱', 1 * DAY + HOUR), m('u3', 'Haha nice one', 1 * DAY)],
    },
    {
      id: 'c5', isGroup: false, members: ['u0', 'u4'], unread: 0, createdAt: now - 8 * DAY,
      messages: [m('u0', 'Loved your new portfolio design!', 2 * DAY + HOUR), m('u4', 'Thanks!', 2 * DAY)],
    },
  ]

  const n = (fields, ago, read = false) => ({ id: `n${Math.random().toString(36).slice(2, 8)}`, createdAt: now - ago, read, ...fields })

  const notifications = [
    n({ type: 'like', fromId: 'u1', text: 'liked your post', preview: 'Started learning React this month…', link: '/post/p8' }, 10 * MIN),
    n({ type: 'comment', fromId: 'u1', text: 'commented on your post', preview: 'Welcome to the club 😄', link: '/post/p8' }, 1 * HOUR),
    n({ type: 'message', fromId: 'u2', text: 'sent you a message', preview: 'Send me the photos you clicked too', link: '/messages?c=c2' }, 2 * HOUR),
    n({ type: 'friend_request', fromId: 'u10', text: 'sent you a friend request', link: '/profile/u10' }, 3 * HOUR),
    n({ type: 'friend_request', fromId: 'u12', text: 'sent you a friend request', link: '/profile/u12' }, 5 * HOUR),
    n({ type: 'share', fromId: 'u4', text: 'shared your post', preview: 'Good morning everyone ☀️', link: '/post/p9' }, 1 * DAY, true),
    n({ type: 'like', fromId: 'u2', text: 'liked your photo', preview: 'Good morning everyone ☀️', link: '/post/p9' }, 2 * DAY, true),
    n({ type: 'friend_accept', fromId: 'u8', text: 'accepted your friend request', link: '/profile/u8' }, 3 * DAY, true),
  ]

  return {
    isLoggedIn: true,
    theme: 'light',
    users,
    friends: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'],
    requests: ['u10', 'u12'],
    sentRequests: [],
    groups,
    joinedGroups: ['g1', 'g2'],
    saved: ['p3'],
    posts,
    conversations,
    notifications,
  }
}
