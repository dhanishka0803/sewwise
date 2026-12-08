import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Check,
  ClipboardList,
  CreditCard,
  Menu,
  RotateCcw,
  Ruler,
  Scissors,
  ShieldAlert,
  Shirt,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import SewWiseLogo from '../../assets/SewWiseLogo';
import './LandingPage.css';

const features = [
  {
    icon: Ruler,
    title: 'Digital Measurement Passport',
    description: 'Versioned measurement history. Never lose a fitting record.',
  },
  {
    icon: ClipboardList,
    title: 'Order Management',
    description: 'Create orders and track every garment through each stage.',
  },
  {
    icon: RotateCcw,
    title: 'Alteration History',
    description: 'Every fitting change recorded and shown on the next order.',
  },
  {
    icon: Scissors,
    title: 'Fabric Waste Optimizer',
    description: 'Estimate fabric use before cutting to reduce waste.',
  },
  {
    icon: ShieldAlert,
    title: 'Delivery Risk Engine',
    description: 'Spot orders likely to be late, with the reason shown.',
  },
  {
    icon: CreditCard,
    title: 'Payment Tracking',
    description: 'Record advances and balances for every order.',
  },
  {
    icon: Smartphone,
    title: 'Customer Portal',
    description: 'Customers follow their order progress from their phone.',
  },
  {
    icon: BarChart3,
    title: 'Business Analytics',
    description: 'Orders, revenue and delivery rates from your own data.',
  },
];

const steps = [
  ['01', 'Create Customer Profile', 'Add client details and start their measurement passport.'],
  ['02', 'Record Measurements', 'Save every measurement as a new version.'],
  ['03', 'Design & Order', 'Attach design references and create the order.'],
  ['04', 'Track Production', 'Move orders from cutting to stitching to ready.'],
  ['05', 'Deliver with Confidence', 'See delivery risk before a deadline is missed.'],
];

const LandingPage: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 40);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>('.landing-reveal');
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-page">
      <header className={`landing-header${isScrolled || menuOpen ? ' is-scrolled' : ''}`}>
        <nav className="landing-nav" aria-label="Main navigation">
          <Link to="/" className="landing-brand" aria-label="SewWise home" onClick={closeMenu}>
            <SewWiseLogo size={38} theme={isScrolled ? 'light' : 'dark'} />
          </Link>

          <div id="landing-navigation" className={`landing-nav-links${menuOpen ? ' is-open' : ''}`}>
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <div className="landing-nav-mobile-actions">
              <Link to="/login" onClick={closeMenu}>Sign in</Link>
              <Link to="/register" className="landing-button landing-button-primary" onClick={closeMenu}>
                Get started
              </Link>
            </div>
          </div>

          <div className="landing-nav-actions">
            <Link to="/login" className="landing-sign-in">Sign in</Link>
            <Link to="/register" className="landing-button landing-button-primary">Get started</Link>
          </div>

          <button
            type="button"
            className="landing-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="landing-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </nav>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <img
            className="landing-hero-image"
            src="/images/hero.jpg"
            alt="Tailoring worktable with measuring and cutting tools ready for a garment"
          />
          <div className="landing-hero-shade" />
          <div className="landing-hero-content landing-reveal">
            <p className="landing-eyebrow">Premium Garment Management</p>
            <h1 id="landing-title">Where Every Stitch Tells A Story</h1>
            <p className="landing-hero-copy">
              Measurements, orders and deliveries for tailoring shops and boutiques, organised in one simple system.
            </p>
            <div className="landing-hero-actions">
              <Link to="/register" className="landing-button landing-button-primary">
                Begin Your Journey <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a href="#features" className="landing-button landing-button-outline">
                Explore Features
              </a>
            </div>
          </div>
          <a className="landing-scroll-cue" href="#features" aria-label="Scroll to features">
            <ArrowDown size={20} aria-hidden="true" />
          </a>
        </section>

        <section id="features" className="landing-section landing-features">
          <div className="landing-container">
            <div className="landing-section-heading landing-reveal">
              <p className="landing-kicker">Thoughtfully made for your work</p>
              <h2>Everything Your Studio Needs</h2>
              <p>Built for tailors, not a generic CRM.</p>
            </div>

            <div className="landing-feature-grid">
              {features.map(({ icon: Icon, title, description }, index) => (
                <article className="landing-feature-card landing-reveal" key={title} style={{ transitionDelay: `${index * 45}ms` }}>
                  <span className="landing-feature-icon">
                    <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>

            <div className="landing-photo-row landing-reveal" aria-label="A look inside the tailoring craft">
              <figure className="landing-photo-tile landing-photo-fabric">
                <img src="/images/fabric.jpg" alt="A sweatshirt and denim arranged for garment reference" loading="lazy" />
                <figcaption>Choose with care</figcaption>
              </figure>
              <figure className="landing-photo-tile landing-photo-garment">
                <img src="/images/garment.jpg" alt="A shirt and denim laid out as a finished look" loading="lazy" />
                <figcaption>Made to fit</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="landing-section landing-process">
          <div className="landing-container">
            <div className="landing-section-heading landing-reveal">
              <p className="landing-kicker">A clearer way to work</p>
              <h2>From First Fitting to Final Delivery</h2>
            </div>

            <ol className="landing-steps">
              {steps.map(([number, title, description], index) => (
                <li className="landing-step landing-reveal" key={number} style={{ transitionDelay: `${index * 65}ms` }}>
                  <span className="landing-step-number">{number}</span>
                  <span className="landing-step-rule" aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="landing-section landing-about">
          <div className="landing-container landing-about-layout">
            <div className="landing-about-visual landing-reveal">
              <img
                className="landing-about-main-image"
                src="/images/sewing.jpg"
                alt="Knitwear and finished pieces displayed together on a garment rack"
                loading="lazy"
              />
              <div className="landing-about-detail landing-about-detail-top">
                <img src="/images/fabric.jpg" alt="A sweatshirt and denim arranged for garment reference" loading="lazy" />
              </div>
              <div className="landing-about-detail landing-about-detail-bottom">
                <img src="/images/garment.jpg" alt="A shirt and denim laid out as a finished look" loading="lazy" />
                <span><Shirt size={15} aria-hidden="true" /> Made with intention</span>
              </div>
            </div>

            <div className="landing-about-copy landing-reveal">
              <p className="landing-kicker">About SewWise</p>
              <h2>Made for the craft of tailoring</h2>
              <p>
                SewWise replaces paper notebooks and scattered chats with one organised system. It keeps every customer's fit history, orders and payments together.
              </p>
              <ul className="landing-check-list">
                <li><Check size={17} aria-hidden="true" /> Measurement history</li>
                <li><Check size={17} aria-hidden="true" /> Order tracking</li>
                <li><Check size={17} aria-hidden="true" /> Customer portal</li>
              </ul>
              <Link to="/register" className="landing-text-link">
                Discover SewWise <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="landing-cta-section">
          <div className="landing-container">
            <div className="landing-cta landing-reveal">
              <div className="landing-cta-stitch" aria-hidden="true" />
              <p className="landing-kicker">Your craft, thoughtfully organised</p>
              <h2>Start Today, Free</h2>
              <p>Set up your shop in minutes.</p>
              <Link to="/register" className="landing-button landing-button-primary">
                Create Free Account <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-layout">
          <div className="landing-footer-brand">
            <Link to="/" aria-label="SewWise home"><SewWiseLogo size={36} theme="dark" /></Link>
            <p>Smart garment management for tailoring shops and boutiques.</p>
          </div>
          <nav className="landing-footer-links" aria-label="Footer navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Register</Link>
          </nav>
          <p className="landing-copyright">© 2026 SewWise</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
