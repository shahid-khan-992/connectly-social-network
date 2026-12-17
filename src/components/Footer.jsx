import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn, FaYoutube, FaGithub } from 'react-icons/fa'

const socials = [
  { href: 'https://facebook.com', label: 'Facebook', icon: FaFacebookF },
  { href: 'https://instagram.com', label: 'Instagram', icon: FaInstagram },
  { href: 'https://twitter.com', label: 'Twitter', icon: FaTwitter },
  { href: 'https://linkedin.com', label: 'LinkedIn', icon: FaLinkedinIn },
  { href: 'https://youtube.com', label: 'YouTube', icon: FaYoutube },
  { href: 'https://github.com', label: 'GitHub', icon: FaGithub },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="logo">
            <span className="logo-mark">C</span>
            <span className="logo-text">Connectly</span>
          </Link>
          <p>Connect with friends, share moments and discover what’s trending.</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/about">About Us</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/contact">Contact Us</Link>
        </nav>

        <div className="footer-social">
          {socials.map(({ href, label, icon: Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
              <Icon />
            </a>
          ))}
        </div>
      </div>
      <div className="footer-copy">© {new Date().getFullYear()} Connectly. All rights reserved.</div>
    </footer>
  )
}
