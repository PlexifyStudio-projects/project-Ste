import { useEffect, useRef, useCallback, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DNAHelix3D from './DNAHelix3D';

gsap.registerPlugin(ScrollTrigger);

// ── Mouse Glow ──────────────────────────────────────────────
function MouseGlow() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });

    const handler = (e) => {
      xTo(e.clientX - window.innerWidth / 2);
      yTo(e.clientY - window.innerHeight / 2);
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return <div ref={ref} className="hero__mouse-glow" />;
}

// ═══════════════════════════════════════════════════════════
// MAIN HERO
// ═══════════════════════════════════════════════════════════
function Hero() {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const badgeRef = useRef(null);
  const actionsRef = useRef(null);
  const scrollRef = useRef(null);
  const statsRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.5 });

      // Badge slides in
      tl.fromTo(badgeRef.current, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7 });

      // Title lines — cinematic entrance with 3D perspective
      const lines = titleRef.current?.querySelectorAll('.hero__title-line');
      if (lines) {
        tl.fromTo(
          lines,
          { y: 100, opacity: 0, rotationX: -30, transformPerspective: 800 },
          { y: 0, opacity: 1, rotationX: 0, duration: 1.2, stagger: 0.2, ease: 'power4.out' },
          '-=0.3'
        );
      }

      // "VIDA." special entrance
      const glowWord = titleRef.current?.querySelector('.hero__title-glow');
      if (glowWord) {
        tl.fromTo(
          glowWord,
          { scale: 0.8, filter: 'blur(10px)' },
          { scale: 1, filter: 'blur(0px)', duration: 0.8, ease: 'back.out(1.7)' },
          '-=0.6'
        );
      }

      // Subtitle wipes in
      tl.fromTo(subtitleRef.current, { y: 30, opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { y: 0, opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.9 }, '-=0.5');

      // Buttons pop in
      const btns = actionsRef.current?.querySelectorAll('.hero__btn');
      if (btns) {
        tl.fromTo(btns, { y: 20, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)' }, '-=0.4');
      }

      // Stats counter animation
      const stats = statsRef.current?.querySelectorAll('.hero__stat');
      if (stats) {
        tl.fromTo(stats, { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1 }, '-=0.3');
      }

      // Scroll indicator
      tl.fromTo(scrollRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 }, '-=0.1');

      // Continuous subtle float for title
      gsap.to(titleRef.current, {
        y: -5,
        duration: 3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Fade out DNA canvas as user scrolls past hero into about
  useEffect(() => {
    const dnaContainer = document.querySelector('.hero__three-container');
    if (!dnaContainer) return;

    const st = ScrollTrigger.create({
      trigger: '#nosotros',
      start: 'top bottom',
      end: 'center top',
      scrub: true,
      onUpdate: (self) => {
        dnaContainer.style.opacity = Math.max(0, 1 - self.progress);
      },
    });

    return () => st.kill();
  }, []);

  const handleMouseMove = useCallback((e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    gsap.to('.hero__content', { x: x * -10, y: y * -6, duration: 0.8, ease: 'power2.out' });
  }, []);

  return (
    <section ref={heroRef} className="hero" id="inicio" onMouseMove={handleMouseMove}>
      {/* 3D DNA Helix — Full viewport background */}
      <Suspense fallback={<div className="hero__bg" />}>
        <DNAHelix3D />
      </Suspense>

      <MouseGlow />

      {/* Content — left side */}
      <div className="hero__content">
        <div ref={badgeRef} className="hero__badge">
          <span className="hero__badge-dot" />
          <span>Genómica 2026</span>
          <span className="hero__badge-line" />
        </div>

        <h1 ref={titleRef} className="hero__title">
          <span className="hero__title-line">EL FUTURO</span>
          <span className="hero__title-line">ES <span className="hero__title-glow">ADN.</span></span>
        </h1>

        <p ref={subtitleRef} className="hero__subtitle">
          Secuenciación genómica avanzada y medicina personalizada que redefine la salud.
        </p>

        <div ref={actionsRef} className="hero__actions">
          <a href="#genomica" className="hero__btn hero__btn--primary">
            <span>Explorar ADN</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hero__btn-arrow">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
          <a href="#investigacion" className="hero__btn hero__btn--outline">
            <span>Investigación</span>
          </a>
        </div>

        <div ref={statsRef} className="hero__stats">
          <div className="hero__stat">
            <span className="hero__stat-number">3.2B</span>
            <span className="hero__stat-label">Pares de bases</span>
          </div>
          <div className="hero__stat-divider" />
          <div className="hero__stat">
            <span className="hero__stat-number">20K+</span>
            <span className="hero__stat-label">Genes codificantes</span>
          </div>
          <div className="hero__stat-divider" />
          <div className="hero__stat">
            <span className="hero__stat-number">99.9%</span>
            <span className="hero__stat-label">ADN compartido</span>
          </div>
        </div>
      </div>

      {/* Side label */}
      <div className="hero__side-label">
        <span>SCIENCE</span>
        <span className="hero__side-dot" />
      </div>

      {/* Scroll */}
      <div ref={scrollRef} className="hero__scroll">
        <div className="hero__scroll-track">
          <div className="hero__scroll-thumb" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
