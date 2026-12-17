import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiPhone, FiMapPin, FiSend, FiCompass } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import { EmptyState } from '../components/ui'

function InfoLayout({ title, subtitle, children }) {
  return (
    <div className="page narrow">
      <div className="info-hero">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="card info-body">{children}</div>
    </div>
  )
}

export function About() {
  return (
    <InfoLayout title="About Us" subtitle="We help people stay close to the friends and communities they care about.">
      <h3>Our mission</h3>
      <p>Connectly is a place to share everyday moments, have real conversations and find communities around the things you love — from coding and cricket to food and travel.</p>
      <div className="info-stats">
        <div><b>2M+</b><span>People</span></div>
        <div><b>40K</b><span>Groups</span></div>
        <div><b>120M</b><span>Messages a month</span></div>
      </div>
      <h3>What we value</h3>
      <ul>
        <li><b>People first.</b> Your feed shows friends and groups you chose, not random content.</li>
        <li><b>Privacy by default.</b> You control who sees your posts and profile.</li>
        <li><b>Kindness.</b> We build tools that encourage respectful conversations.</li>
      </ul>
    </InfoLayout>
  )
}

export function Privacy() {
  return (
    <InfoLayout title="Privacy Policy" subtitle="Last updated: December 2026">
      <h3>1. Information we collect</h3>
      <p>We collect the information you provide when you create an account, such as your name, email and profile details, as well as content you post and messages you send.</p>
      <h3>2. How we use it</h3>
      <p>We use your information to operate the service, personalise your feed, keep the platform safe and communicate with you about your account.</p>
      <h3>3. Your choices</h3>
      <p>You can make your account private, hide your online status, and edit or delete your posts at any time from your profile settings.</p>
      <h3>4. Data security</h3>
      <p>We use industry-standard measures to protect your data. No method of transmission over the internet is 100% secure, but we work hard to keep your information safe.</p>
      <h3>5. Contact</h3>
      <p>Questions about privacy? <Link to="/contact" className="hashtag">Contact us</Link>.</p>
    </InfoLayout>
  )
}

export function Terms() {
  return (
    <InfoLayout title="Terms of Service" subtitle="Please read these terms carefully before using Connectly.">
      <h3>1. Using Connectly</h3>
      <p>You must be at least 13 years old to use the service. You are responsible for the activity that happens on your account.</p>
      <h3>2. Your content</h3>
      <p>You own the content you post. By posting, you give us permission to display it to the audience you choose.</p>
      <h3>3. Community standards</h3>
      <p>Don’t post content that is illegal, hateful, harassing or that violates someone else’s rights. We may remove content or suspend accounts that break these rules.</p>
      <h3>4. Changes</h3>
      <p>We may update these terms from time to time. Continued use of the service means you accept the updated terms.</p>
    </InfoLayout>
  )
}

export function Contact() {
  const { showToast, me } = useApp()
  const [form, setForm] = useState({ name: me.name, email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter your name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Please enter a valid email'
    if (form.message.trim().length < 10) errs.message = 'Message should be at least 10 characters'
    setErrors(errs)
    if (Object.keys(errs).length) return
    showToast('Thanks! We’ll get back to you within 24 hours.')
    setForm({ name: me.name, email: '', subject: '', message: '' })
  }

  return (
    <InfoLayout title="Contact Us" subtitle="Have a question or feedback? We’d love to hear from you.">
      <div className="contact-grid">
        <div className="contact-info">
          <p><FiMail /> support@connectly.app</p>
          <p><FiPhone /> +91 98765 43210</p>
          <p><FiMapPin /> Connaught Place, New Delhi, India</p>
        </div>
        <form className="form-grid" onSubmit={submit} noValidate>
          <label>Name<input value={form.name} onChange={set('name')} />{errors.name && <span className="error">{errors.name}</span>}</label>
          <label>Email<input type="email" value={form.email} onChange={set('email')} />{errors.email && <span className="error">{errors.email}</span>}</label>
          <label className="span-2">Subject<input value={form.subject} onChange={set('subject')} /></label>
          <label className="span-2">Message<textarea rows={5} value={form.message} onChange={set('message')} />{errors.message && <span className="error">{errors.message}</span>}</label>
          <div className="span-2"><button className="btn btn-primary"><FiSend /> Send message</button></div>
        </form>
      </div>
    </InfoLayout>
  )
}

export function NotFound() {
  return (
    <div className="page narrow">
      <div className="card">
        <EmptyState icon={<FiCompass />} title="Page not found" text="The page you’re looking for doesn’t exist.">
          <Link to="/" className="btn btn-primary">Go home</Link>
        </EmptyState>
      </div>
    </div>
  )
}
