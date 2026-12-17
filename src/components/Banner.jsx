import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi'
import { featured } from '../data'

export default function Banner({ onClose }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = featured.length

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000)
    return () => clearInterval(t)
  }, [paused, count])

  const go = (i) => setIndex((i + count) % count)

  return (
    <section
      className="banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured posts and announcements"
    >
      <div className="banner-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {featured.map((s, i) => (
          <div className="slide" key={s.id} aria-hidden={i !== index} style={{ backgroundImage: `url(${s.image})` }}>
            <div className="slide-content">
              <span className="slide-tag">{s.tag}</span>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <Link to={s.cta.to} className="btn btn-light" tabIndex={i === index ? 0 : -1}>{s.cta.label}</Link>
            </div>
          </div>
        ))}
      </div>
      {onClose && <button className="banner-close" onClick={onClose} aria-label="Hide highlights" title="Hide highlights"><FiX /></button>}
      <button className="banner-arrow left" onClick={() => go(index - 1)} aria-label="Previous slide"><FiChevronLeft /></button>
      <button className="banner-arrow right" onClick={() => go(index + 1)} aria-label="Next slide"><FiChevronRight /></button>
      <div className="banner-dots">
        {featured.map((s, i) => (
          <button key={s.id} className={i === index ? 'active' : ''} onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} />
        ))}
      </div>
    </section>
  )
}
