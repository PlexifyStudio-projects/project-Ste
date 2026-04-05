import { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';

const NAV_LINKS = [
  {
    label: 'Inicio',
    href: '#inicio',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* DNA helix mini */}
        <path d="M7 4C7 4 10 7 12 10C14 13 17 16 17 16" />
        <path d="M17 4C17 4 14 7 12 10C10 13 7 16 7 16" />
        <line x1="8" y1="6" x2="16" y2="6" opacity="0.5" />
        <line x1="9" y1="10" x2="15" y2="10" opacity="0.5" />
        <line x1="9" y1="14" x2="15" y2="14" opacity="0.5" />
        <circle cx="12" cy="20" r="2" strokeWidth="1" opacity="0.4" />
      </svg>
    ),
  },
  {
    label: 'Genómica',
    href: '#genomica',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Chromosome */}
        <path d="M8 3C6 3 5 4.5 5 6C5 8 7 9 7 11C7 13 5 14 5 16C5 17.5 6 19 8 19" />
        <path d="M16 3C18 3 19 4.5 19 6C19 8 17 9 17 11C17 13 19 14 19 16C19 17.5 18 19 16 19" />
        <line x1="8" y1="3" x2="16" y2="3" />
        <line x1="8" y1="19" x2="16" y2="19" />
        <line x1="7" y1="11" x2="17" y2="11" />
        <circle cx="12" cy="22" r="1" fill="currentColor" opacity="0.3" />
      </svg>
    ),
  },
  {
    label: 'Laboratorio',
    href: '#laboratorio',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Microscope */}
        <path d="M14 4L10 4" />
        <path d="M12 4L12 11" />
        <circle cx="12" cy="14" r="3" />
        <path d="M9 14L4 19" />
        <path d="M3 20L20 20" />
        <path d="M15 14L19 14" />
        <path d="M17 11L17 20" />
        <circle cx="12" cy="14" r="1" fill="currentColor" opacity="0.3" />
      </svg>
    ),
  },
  {
    label: 'Investigación',
    href: '#investigacion',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Cell / Organism */}
        <ellipse cx="12" cy="12" rx="9" ry="7" />
        <ellipse cx="12" cy="12" rx="3" ry="2.5" />
        <circle cx="12" cy="12" r="1" fill="currentColor" opacity="0.4" />
        <circle cx="7" cy="10" r="1.5" strokeWidth="1" opacity="0.5" />
        <circle cx="16" cy="9" r="1" strokeWidth="1" opacity="0.4" />
        <circle cx="15" cy="14" r="1.2" strokeWidth="1" opacity="0.4" />
        <path d="M5 8Q3 5 5 3" strokeWidth="1" opacity="0.3" />
        <path d="M19 8Q21 5 19 3" strokeWidth="1" opacity="0.3" />
      </svg>
    ),
  },
  {
    label: 'Contacto',
    href: '#contacto',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Neural/network node */}
        <circle cx="12" cy="12" r="3" />
        <circle cx="12" cy="12" r="1" fill="currentColor" opacity="0.3" />
        <path d="M12 9L12 3" />
        <path d="M12 15L12 21" />
        <path d="M9.5 10.5L5 6" />
        <path d="M14.5 13.5L19 18" />
        <path d="M14.5 10.5L19 6" />
        <path d="M9.5 13.5L5 18" />
        <circle cx="12" cy="3" r="1.5" strokeWidth="1" />
        <circle cx="12" cy="21" r="1.5" strokeWidth="1" />
        <circle cx="5" cy="6" r="1.5" strokeWidth="1" />
        <circle cx="19" cy="6" r="1.5" strokeWidth="1" />
        <circle cx="5" cy="18" r="1.5" strokeWidth="1" />
        <circle cx="19" cy="18" r="1.5" strokeWidth="1" />
      </svg>
    ),
  },
];

// DNA Logo with rotation animation
function DNALogo() {
  const iconRef = useRef(null);
  const containerRef = useRef(null);

  const handleMouseEnter = () => {
    gsap.to(iconRef.current, {
      rotation: 180,
      scale: 1.15,
      duration: 0.6,
      ease: 'back.out(1.7)',
    });
  };

  const handleMouseLeave = () => {
    gsap.to(iconRef.current, {
      rotation: 0,
      scale: 1,
      duration: 0.5,
      ease: 'elastic.out(1, 0.4)',
    });
  };

  return (
    <a
      href="#inicio"
      className="header__logo"
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={iconRef} className="header__logo-icon-wrap">
        <svg className="header__logo-svg" viewBox="0 0 40 40" fill="none">
          {/* Double helix strands */}
          <path d="M13 4C13 4 17 10 20 16C23 22 27 28 27 28" stroke="url(#hGrad1)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M27 4C27 4 23 10 20 16C17 22 13 28 13 28" stroke="url(#hGrad1)" strokeWidth="2.5" strokeLinecap="round" />
          {/* Rungs */}
          <line x1="14.5" y1="8" x2="25.5" y2="8" stroke="#F59E0B" strokeWidth="1.2" opacity="0.4" />
          <line x1="15.5" y1="12" x2="24.5" y2="12" stroke="#34D399" strokeWidth="1.2" opacity="0.5" />
          <line x1="15.5" y1="16" x2="24.5" y2="16" stroke="#F59E0B" strokeWidth="1.2" opacity="0.5" />
          <line x1="15.5" y1="20" x2="24.5" y2="20" stroke="#34D399" strokeWidth="1.2" opacity="0.5" />
          <line x1="14.5" y1="24" x2="25.5" y2="24" stroke="#F59E0B" strokeWidth="1.2" opacity="0.4" />
          {/* Nodes */}
          <circle cx="13" cy="4" r="2" fill="#F59E0B" opacity="0.8" />
          <circle cx="27" cy="4" r="2" fill="#34D399" opacity="0.8" />
          <circle cx="27" cy="28" r="2" fill="#F59E0B" opacity="0.8" />
          <circle cx="13" cy="28" r="2" fill="#34D399" opacity="0.8" />
          {/* Tail fade */}
          <path d="M13 28C13 28 16 32 18 36" stroke="url(#hGrad1)" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
          <path d="M27 28C27 28 24 32 22 36" stroke="url(#hGrad2)" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
          <defs>
            <linearGradient id="hGrad1" x1="13" y1="4" x2="27" y2="28">
              <stop stopColor="#F59E0B" />
              <stop offset="0.5" stopColor="#D97706" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="hGrad2" x1="27" y1="4" x2="13" y2="28">
              <stop stopColor="#34D399" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="header__logo-text">
        <span className="header__logo-name">GENESIS</span>
        <span className="header__logo-tag">DNA LABORATORY</span>
      </div>
    </a>
  );
}

// Nav link with icon + magnetic + glow
function NavLink({ label, href, icon }) {
  const ref = useRef(null);
  const iconRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, { x: x * 0.25, y: y * 0.25, duration: 0.3, ease: 'power2.out' });
    gsap.to(iconRef.current, {
      x: x * 0.12,
      y: y * 0.12,
      scale: 1.2,
      rotation: x * 0.08,
      duration: 0.3,
      ease: 'power2.out',
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    gsap.to(iconRef.current, {
      x: 0, y: 0, scale: 1, rotation: 0,
      duration: 0.5, ease: 'elastic.out(1, 0.3)',
    });
  }, []);

  return (
    <a
      ref={ref}
      href={href}
      className="header__link"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <span ref={iconRef} className="header__link-icon">{icon}</span>
      <span className="header__link-label">{label}</span>
      <span className="header__link-glow" />
    </a>
  );
}

function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const mobileNavRef = useRef(null);

  // Close mobile menu on resize past md breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileOpen) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Detect if header overlaps a light-background section
      const lightSections = document.querySelectorAll('.lab');
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom || 0;
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < headerBottom && rect.bottom > 0) overLight = true;
      });
      setIsLight(overLight);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    gsap.fromTo(
      headerRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.3 }
    );

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileNavRef.current) return;
    const links = mobileNavRef.current.querySelectorAll('.header__mobile-link');
    if (isMobileOpen) {
      gsap.fromTo(mobileNavRef.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'power3.inOut' });
      gsap.fromTo(links, { x: -20, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.06, duration: 0.35, delay: 0.15, ease: 'power2.out' });
    } else {
      gsap.to(mobileNavRef.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.3, ease: 'power2.in' });
    }
  }, [isMobileOpen]);

  return (
    <header ref={headerRef} className={`header ${isScrolled ? 'header--scrolled' : ''} ${isLight ? 'header--light' : ''}`}>
      <div className="header__container">
        <DNALogo />

        <nav className="header__nav">
          {NAV_LINKS.map(({ label, href, icon }) => (
            <NavLink key={href} label={label} href={href} icon={icon} />
          ))}
        </nav>

        <a href="#contacto" className="header__cta">
          <span>Explorar</span>
          <svg className="header__cta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </a>

        <button
          className="header__menu-toggle"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={isMobileOpen}
        >
          <span className={`header__menu-icon ${isMobileOpen ? 'header__menu-icon--open' : ''}`} />
        </button>
      </div>

      <nav ref={mobileNavRef} className={`header__mobile-nav ${isMobileOpen ? 'header__mobile-nav--open' : ''}`}>
        {NAV_LINKS.map(({ label, href, icon }) => (
          <a key={href} href={href} className="header__mobile-link" onClick={() => setIsMobileOpen(false)}>
            <span className="header__mobile-icon">{icon}</span>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Header;
