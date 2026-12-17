# Connectly – Social Networking Website

> 🤖 **This project was built with AI.** The code and UI were generated with **Claude AI** (by Anthropic) through Claude Code, based on the assignment requirements below.

**Live demo:** https://shahid-khan-992.github.io/connectly-social-network/

A dynamic social networking front end built with **React 18**, **Vite** and **React Router**. It has no backend: all data (posts, likes, comments, friends, messages, notifications, profile edits) is stored in the browser's `localStorage`, so your changes stay after a refresh. Use **Reset demo data** on the login page to start fresh.

## Features

| Section | What it does |
|---|---|
| **Navbar** | Clickable logo, Home / Profile / Friends / Messages / Notifications links with unread badges, live search (people, posts, groups), account menu with dark mode and logout |
| **Home** | Auto-playing banner of featured posts and announcements, feed from friends and joined groups (All / Friends / Groups tabs), create posts with text, photo or video, like / comment / share, trending hashtags, friend suggestions, online friends |
| **Profile** | Cover photo, profile picture, username, bio, friends list, posts in chronological order (newest or oldest first), photos tab, **Edit Profile** with photo upload and settings (private account, online status, email notifications) |
| **Friends** | All friends, incoming requests (accept / decline), suggestions (send a request) |
| **Messages** | Conversation list, send and receive messages with simulated replies and a typing indicator, **group chats** |
| **Notifications** | Likes, comments, friend requests, messages and shares, with filters, mark all as read, and inline accept / decline |
| **Footer** | About Us, Privacy Policy, Terms of Service and Contact Us pages, plus social media icons |
| **Extras** | Saved posts, full-screen photo viewer, dark mode, responsive layout with a bottom tab bar on mobile |

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The login form is pre-filled with a demo account: just press **Log in**.

## Build

```bash
npm run build
```

Every push to `main` is built and deployed to GitHub Pages by the workflow in `.github/workflows/deploy.yml`.

## Project structure

```
src/
  components/   Navbar, Footer, Banner, CreatePost, PostCard, sidebar widgets, shared UI
  context/      AppContext: app state and every action (posts, friends, chat, notifications)
  pages/        Home, Profile, Friends, Messages, Notifications, Search, Saved, Login, info pages
  data.js       Seed data for the demo
  utils.js      Time formatting and image helpers
```

## Credits

- Built with **Claude AI** (Anthropic)
- Avatars from [pravatar.cc](https://pravatar.cc), photos from [Lorem Picsum](https://picsum.photos), icons from [react-icons](https://react-icons.github.io/react-icons/)
