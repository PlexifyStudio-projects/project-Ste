import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MoleculeScene from './MoleculeScene';
// DNABackground moved to App.jsx dark-zone

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const SPACES = [
  { id: 'seq', title: 'Sala de Secuenciación', tag: 'NGS LAB', stat: '20,000', statLabel: 'genomas/año', img: `${BASE}images/lab/sequencing.jpg`, desc: 'Cuatro Illumina NovaSeq X Plus y dos Oxford Nanopore PromethION operando 24/7 en ambiente ISO Clase 7 con control de temperatura y humedad.' },
  { id: 'bsl', title: 'Bioseguridad Nivel 3', tag: 'BSL-3', stat: 'CLASE III', statLabel: 'cabinas de seguridad', img: `${BASE}images/lab/biosafety.jpg`, desc: 'Presión negativa, doble esclusa, filtros HEPA y sistema de descontaminación automatizado para manipulación de patógenos de alto riesgo.' },
  { id: 'hpc', title: 'Centro HPC', tag: 'COMPUTE', stat: '640', statLabel: 'TFLOPS de IA', img: `${BASE}images/lab/datacenter.jpg`, desc: 'Ocho NVIDIA DGX A100 con almacenamiento de petabytes. Pipelines de bioinformática automatizados con machine learning para análisis genómico.' },
  { id: 'bio', title: 'BioBank Criogénico', tag: 'STORAGE', stat: '-196°C', statLabel: 'nitrógeno líquido', img: `${BASE}images/lab/biobank.jpg`, desc: 'Capacidad para 2 millones de muestras con sistema LIMS de trazabilidad completa, backup redundante y monitoreo ambiental 24/7.' },
];

function Lab() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const aboutSection = document.querySelector('.about');

    const ctx = gsap.context(() => {
      /* ═══ About fade-out when Lab enters ═══ */
      if (aboutSection) {
        gsap.to(aboutSection, {
          autoAlpha: 0, ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 60%',
            end: 'top 10%',
            scrub: true,
            onLeaveBack: () => {
              gsap.to(aboutSection, { autoAlpha: 1, duration: 0.4 });
            },
          },
        });
      }

      /* ── Reveal animations ── */
      ScrollTrigger.batch('.lab__reveal', {
        onEnter: (els) => gsap.to(els, {
          opacity: 1, y: 0, stagger: 0.1, duration: 0.8,
          ease: 'power3.out', overwrite: true,
        }),
        start: 'top 88%',
      });

      /* ── Floating orbs ── */
      document.querySelectorAll('.lab__orb').forEach((orb, i) => {
        gsap.to(orb, {
          y: `random(-50, 50)`, x: `random(-30, 30)`,
          duration: `random(4, 8)`, repeat: -1, yoyo: true,
          ease: 'sine.inOut', delay: i * 0.5,
        });
      });

      /* Equipment moved to Equipment.jsx component */

      /* ── Finale particles (lightweight) ── */
      const finaleCanvas = section.querySelector('.lab__finale-canvas');
      if (finaleCanvas) {
        const fCtx = finaleCanvas.getContext('2d');
        const particles = [];
        for (let i = 0; i < 80; i++) {
          particles.push({
            x: Math.random(), y: Math.random(),
            vx: (Math.random() - 0.5) * 0.0004,
            vy: (Math.random() - 0.5) * 0.0004,
            r: 1 + Math.random() * 2.5,
            a: 0.1 + Math.random() * 0.4,
          });
        }
        let finaleVisible = false;
        const fio = new IntersectionObserver(([e]) => { finaleVisible = e.isIntersecting; }, { threshold: 0.05 });
        fio.observe(finaleCanvas.parentElement);
        const fro = new ResizeObserver(() => {
          const r = finaleCanvas.parentElement.getBoundingClientRect();
          if (r.width < 10) return;
          const d = devicePixelRatio || 1;
          finaleCanvas.width = r.width * d;
          finaleCanvas.height = r.height * d;
          finaleCanvas.style.width = r.width + 'px';
          finaleCanvas.style.height = r.height + 'px';
        });
        fro.observe(finaleCanvas.parentElement);
        let fRaf;
        function finaleFrame() {
          fRaf = requestAnimationFrame(finaleFrame);
          if (!finaleVisible) return;
          const d = devicePixelRatio || 1;
          const w = finaleCanvas.width / d, h = finaleCanvas.height / d;
          if (w < 10) return;
          fCtx.setTransform(d, 0, 0, d, 0, 0);
          fCtx.clearRect(0, 0, w, h);
          for (const p of particles) {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > 1) p.vx *= -1;
            if (p.y < 0 || p.y > 1) p.vy *= -1;
            fCtx.beginPath();
            fCtx.arc(p.x * w, p.y * h, p.r, 0, 6.283);
            fCtx.fillStyle = `rgba(217,119,6,${p.a})`;
            fCtx.fill();
          }
          // Draw connections
          fCtx.strokeStyle = 'rgba(217,119,6,0.06)';
          fCtx.lineWidth = 0.5;
          for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
              const dx = (particles[i].x - particles[j].x) * w;
              const dy = (particles[i].y - particles[j].y) * h;
              if (dx * dx + dy * dy < 15000) {
                fCtx.beginPath();
                fCtx.moveTo(particles[i].x * w, particles[i].y * h);
                fCtx.lineTo(particles[j].x * w, particles[j].y * h);
                fCtx.stroke();
              }
            }
          }
        }
        fRaf = requestAnimationFrame(finaleFrame);
      }

      /* ═══ SHOWCASE — cinematic scroll-driven transitions ═══ */
      const showcase = document.querySelector('.lab__showcase');
      if (!showcase) return;

      const cards = gsap.utils.toArray('.lab__showcase-card');
      const navDots = gsap.utils.toArray('.lab__showcase-nav-dot');
      const progressFill = showcase.querySelector('.lab__showcase-progress-fill');
      const counter = showcase.querySelector('.lab__showcase-counter-current');

      // Initial states: only first card visible
      gsap.set(cards.slice(1), { opacity: 0 });
      gsap.set(cards.slice(1).map(c => c.querySelector('.lab__showcase-media')), {
        scale: 1.08, opacity: 0,
      });
      gsap.set(cards.slice(1).map(c => c.querySelector('.lab__showcase-content')), {
        y: 60, opacity: 0,
      });

      const transitions = cards.length - 1;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: showcase,
          pin: true,
          scrub: 0.6,
          start: 'top top',
          end: `+=${transitions * 110}%`,
          onUpdate: (self) => {
            // Update counter
            const idx = Math.min(
              cards.length - 1,
              Math.floor(self.progress * cards.length)
            );
            if (counter) counter.textContent = `0${idx + 1}`;
          },
        },
      });

      // Progress bar fills linearly
      tl.to(progressFill, {
        scaleX: 1, ease: 'none', duration: transitions,
      }, 0);

      // Dark overlay for the 4th card transition
      const darkOverlay = showcase.querySelector('.lab__showcase-dark');

      // Build transitions between cards
      cards.forEach((card, i) => {
        if (i >= transitions) return;

        const exitMedia = card.querySelector('.lab__showcase-media');
        const exitContent = card.querySelector('.lab__showcase-content');
        const nextCard = cards[i + 1];
        const enterMedia = nextCard.querySelector('.lab__showcase-media');
        const enterContent = nextCard.querySelector('.lab__showcase-content');

        // ─ Exit current card ─
        tl.to(exitMedia, {
          scale: 0.88, opacity: 0, duration: 0.55, ease: 'power2.in',
        }, i + 0.05);
        tl.to(exitContent, {
          y: -50, opacity: 0, duration: 0.45, ease: 'power2.in',
        }, i + 0.1);

        // ─ Nav dots ─
        if (navDots[i]) tl.to(navDots[i], { opacity: 0.2, duration: 0.3 }, i + 0.15);
        if (navDots[i + 1]) tl.to(navDots[i + 1], { opacity: 1, duration: 0.35 }, i + 0.45);

        // ─ Enter next card ─
        tl.to(nextCard, { opacity: 1, duration: 0.01 }, i + 0.35);
        tl.fromTo(enterMedia,
          { scale: 1.08, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: 'power2.out' },
          i + 0.38,
        );
        tl.fromTo(enterContent,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' },
          i + 0.48,
        );

        // ─ Dark transition on last card ─
        if (i === transitions - 1 && darkOverlay) {
          tl.to(darkOverlay, { opacity: 1, duration: 0.6 }, i + 0.3);

          // All text elements in the last card go white
          const statNum = nextCard.querySelector('.lab__showcase-stat-num');
          const statLabel = nextCard.querySelector('.lab__showcase-stat-label');
          const title = nextCard.querySelector('h3');
          const desc = nextCard.querySelector('p');
          const line = nextCard.querySelector('.lab__showcase-line');

          if (statNum) tl.to(statNum, { color: '#ffffff', duration: 0.4 }, i + 0.45);
          if (statLabel) tl.to(statLabel, { color: 'rgba(255,255,255,0.6)', duration: 0.4 }, i + 0.45);
          if (title) tl.to(title, { color: '#ffffff', duration: 0.4 }, i + 0.45);
          if (desc) tl.to(desc, { color: 'rgba(255,255,255,0.55)', duration: 0.4 }, i + 0.5);
          if (line) tl.to(line, { background: 'linear-gradient(90deg,#D97706,#F59E0B)', duration: 0.3 }, i + 0.5);

          // Progress bar inverts
          if (progressFill) tl.to(progressFill.parentElement, { background: 'rgba(255,255,255,0.1)', duration: 0.3 }, i + 0.4);

          // Nav + counter go light
          navDots.forEach((dot) => {
            tl.to(dot.querySelector('.lab__showcase-nav-num'), { color: '#D97706', duration: 0.3 }, i + 0.45);
            tl.to(dot.querySelector('.lab__showcase-nav-label'), { color: 'rgba(255,255,255,0.4)', duration: 0.3 }, i + 0.45);
          });
          if (counter) tl.to(counter, { color: '#ffffff', duration: 0.3 }, i + 0.45);
          const counterTotal = showcase.querySelector('.lab__showcase-counter-total');
          const counterSep = showcase.querySelector('.lab__showcase-counter-sep');
          if (counterTotal) tl.to(counterTotal, { color: 'rgba(255,255,255,0.4)', duration: 0.3 }, i + 0.45);
          if (counterSep) tl.to(counterSep, { color: 'rgba(255,255,255,0.3)', duration: 0.3 }, i + 0.45);
        }
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="lab" id="laboratorio">
      {/* Decorative orbs */}
      <div className="lab__orbs">
        <div className="lab__orb lab__orb--1" />
        <div className="lab__orb lab__orb--2" />
        <div className="lab__orb lab__orb--3" />
      </div>

      {/* ── Opening ──────────────────────────────────────────── */}
      <div className="lab__opening">
        <div className="lab__opening-inner">
          <span className="lab__tag lab__reveal">Instalaciones</span>
          <h2 className="lab__hero-title lab__reveal">
            Donde la ciencia<br />
            <span className="lab__hero-accent">cobra vida.</span>
          </h2>
          <p className="lab__hero-desc lab__reveal">
            12,000 m² de laboratorios de última generación en Colombia.
            Certificados ISO 15189, CAP y CLIA. La infraestructura genómica
            más avanzada de Latinoamérica.
          </p>
          <div className="lab__mini-stats lab__reveal">
            <div className="lab__mini-stat"><span>12,000</span> m²</div>
            <div className="lab__mini-stat"><span>24/7</span> operación</div>
            <div className="lab__mini-stat"><span>ISO</span> 15189</div>
            <div className="lab__mini-stat"><span>120+</span> científicos</div>
          </div>
        </div>
        <MoleculeScene />
        <div className="lab__v-line" />
      </div>

      {/* ── Showcase — immersive scroll-driven spaces ─────── */}
      <div className="lab__showcase">
        {/* Side navigation */}
        <nav className="lab__showcase-nav">
          {SPACES.map((s, i) => (
            <div
              key={s.id}
              className="lab__showcase-nav-dot"
              style={{ opacity: i === 0 ? 1 : 0.2 }}
            >
              <span className="lab__showcase-nav-num">0{i + 1}</span>
              <span className="lab__showcase-nav-label">{s.tag}</span>
            </div>
          ))}
        </nav>

        {/* Counter */}
        <div className="lab__showcase-counter">
          <span className="lab__showcase-counter-current">01</span>
          <span className="lab__showcase-counter-sep">/</span>
          <span className="lab__showcase-counter-total">0{SPACES.length}</span>
        </div>

        {/* Card stack */}
        <div className="lab__showcase-stack">
          {SPACES.map((space, i) => (
            <div
              key={space.id}
              className="lab__showcase-card"
              style={{ zIndex: SPACES.length - i }}
            >
              <div className="lab__showcase-media">
                <img src={space.img} alt={space.title} loading="lazy" />
                <div className="lab__showcase-media-overlay" />
                <span className="lab__showcase-badge">{space.tag}</span>
              </div>
              <div className="lab__showcase-content">
                <div className="lab__showcase-stat">
                  <span className="lab__showcase-stat-num">{space.stat}</span>
                  <span className="lab__showcase-stat-label">{space.statLabel}</span>
                </div>
                <h3>{space.title}</h3>
                <p>{space.desc}</p>
                <div className="lab__showcase-line" />
              </div>
            </div>
          ))}
        </div>

        {/* Dark overlay — activates on 4th card */}
        <div className="lab__showcase-dark" />

        {/* Progress bar */}
        <div className="lab__showcase-progress">
          <div className="lab__showcase-progress-fill" />
        </div>
      </div>

      {/* Equipment + Contact moved to dark-zone in App.jsx */}
    </section>
  );
}

export default Lab;
