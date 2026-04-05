import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const SERVICES = [
  { num: '01', title: 'Secuenciacion Genomica', subtitle: 'Whole Genome Sequencing', desc: 'Genoma completo con cobertura 30x-60x. Identificacion de SNVs, indels, CNVs y variantes estructurales para diagnostico clinico e investigacion translacional.', meta: 'Turnaround: 10-15 dias', img: `${BASE}images/services/genomics.jpg`, accent: '#F59E0B' },
  { num: '02', title: 'Exoma Clinico', subtitle: 'Clinical Exome', desc: 'Analisis profundo de +20,000 genes codificantes del genoma humano. Diagnostico molecular de enfermedades raras y hereditarias con validacion clinica.', meta: 'Turnaround: 5-7 dias', img: `${BASE}images/services/exome.jpg`, accent: '#34D399' },
  { num: '03', title: 'Panel Oncologico', subtitle: 'Tumor Profiling', desc: 'Perfilamiento tumoral de 523 genes. Mutaciones accionables, biomarcadores predictivos, opciones de inmunoterapia y resistencia a tratamientos.', meta: '523 genes | FDA cleared', img: `${BASE}images/services/oncology.jpg`, accent: '#F97316' },
  { num: '04', title: 'Farmacogenomica', subtitle: 'Pharmacogenomics', desc: 'Variantes del citocromo P450 y genes clave. Prediccion de respuesta y toxicidad para +200 farmacos. Dosificacion personalizada basada en evidencia.', meta: '200+ farmacos', img: `${BASE}images/services/pharma.jpg`, accent: '#A855F7' },
  { num: '05', title: 'NIPT Prenatal', subtitle: 'Non-Invasive Prenatal Testing', desc: 'Screening de ultima generacion. Trisomias 13, 18, 21 y microdeleciones desde semana 10 con muestra de sangre materna. Sin riesgo para el bebe.', meta: 'Sensibilidad: 99.7%', img: `${BASE}images/services/prenatal.jpg`, accent: '#EC4899' },
  { num: '06', title: 'Metagenomica', subtitle: 'Metagenomics', desc: 'Secuenciacion shotgun de comunidades microbianas. Identificacion rapida de patogenos sin cultivo previo. Clinica, ambiente y forense.', meta: 'Clinico | Ambiental | Forense', img: `${BASE}images/services/metagenomics.jpg`, accent: '#06B6D4' },
  { num: '07', title: 'Epigenomica', subtitle: 'Epigenomics', desc: 'Metilacion del ADN a resolucion de nucleotido. Modificaciones de histonas. Reloj epigenetico de Horvath para edad biologica real.', meta: 'Reloj epigenetico', img: `${BASE}images/services/epigenomics.jpg`, accent: '#8B5CF6' },
  { num: '08', title: 'Transcriptomica', subtitle: 'Transcriptomics', desc: 'RNA-Seq de alto rendimiento. Perfiles de expresion genica con tecnologia single-cell y spatial transcriptomics para atlas celulares.', meta: 'Single-cell | Spatial', img: `${BASE}images/services/transcriptomics.jpg`, accent: '#14B8A6' },
  { num: '09', title: 'Terapia Genica', subtitle: 'Gene Therapy', desc: 'Diseno de vectores AAV y edicion CRISPR-Cas9 para enfermedades monogenicas. Pipeline completo del laboratorio al ensayo clinico fase I/II.', meta: 'CRISPR-Cas9 | AAV', img: `${BASE}images/services/genetherapy.jpg`, accent: '#F59E0B' },
];

export default function ServiceSlider() {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef(null);
  const slidesRef = useRef([]);
  const isAnimating = useRef(false);

  // Use ScrollTrigger with scrub + snap — the natural GSAP way
  // The trick: we create a tall spacer (9 x 100vh) so the user scrolls normally
  // and GSAP snaps to each "page"
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const totalPages = SERVICES.length;

    const st = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      // Each service = 100vh of scroll distance
      end: () => '+=' + (window.innerHeight * (totalPages - 1)),
      pin: true,
      scrub: false, // no scrub — we handle manually
      snap: {
        snapTo: 1 / (totalPages - 1),
        duration: 0.2,
        delay: 0,
        ease: 'power2.inOut',
      },
      onUpdate: (self) => {
        const newIndex = Math.round(self.progress * (totalPages - 1));
        setCurrent(newIndex);
      },
    });

    return () => st.kill();
  }, []);

  // Animate slide change
  useEffect(() => {
    isAnimating.current = true;
    const slide = slidesRef.current[current];
    if (!slide) { isAnimating.current = false; return; }

    // Hide all, show current
    slidesRef.current.forEach((s, i) => {
      if (!s) return;
      if (i === current) {
        gsap.set(s, { display: 'flex' });
        const content = s.querySelector('.about__srv-content');
        const visual = s.querySelector('.about__srv-visual');
        const bgNum = s.querySelector('.about__srv-bg-num');

        const tl = gsap.timeline({
          onComplete: () => { isAnimating.current = false; },
          defaults: { ease: 'power3.out' },
        });
        tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.15 });
        if (content) tl.fromTo(content.children, { y: 15, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.25 }, 0);
        if (visual) tl.fromTo(visual, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 }, 0);
        if (bgNum) tl.fromTo(bgNum, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
      } else {
        gsap.set(s, { display: 'none', opacity: 0 });
      }
    });

    // BG color: 1-5 dark, 6-9 transitions to warm white
    const progress = Math.max(0, (current - 4) / 4);
    const r = Math.round(5 + progress * 227);
    const g = Math.round(5 + progress * 223);
    const b = Math.round(5 + progress * 217);
    gsap.to(containerRef.current, { backgroundColor: `rgb(${r},${g},${b})`, duration: 0.3 });
  }, [current]);

  return (
    <div ref={containerRef} className="about__slider" id="servicios">
      {/* Dots */}
      <div className="about__slider-dots">
        {SERVICES.map((s, i) => (
          <button
            key={s.num}
            className={`about__slider-dot ${i === current ? 'about__slider-dot--active' : ''}`}
            style={{ '--dot-color': s.accent }}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>

      {/* Counter */}
      <div className="about__slider-counter">
        <span className="about__slider-current">{SERVICES[current].num}</span>
        <span className="about__slider-sep">/</span>
        <span className="about__slider-total">09</span>
      </div>

      {/* Slides */}
      {SERVICES.map((srv, i) => (
        <div
          key={srv.num}
          ref={(el) => (slidesRef.current[i] = el)}
          className="about__srv-slide"
          style={{ display: i === 0 ? 'flex' : 'none' }}
        >
          <span className="about__srv-bg-num">{srv.num}</span>
          <div className="about__srv-content">
            <span className="about__srv-num" style={{ borderColor: srv.accent, color: srv.accent }}>{srv.num}</span>
            <span className="about__srv-subtitle">{srv.subtitle}</span>
            <h3>{srv.title}</h3>
            <p>{srv.desc}</p>
            <span className="about__srv-detail" style={{ '--accent': srv.accent }}>{srv.meta}</span>
          </div>
          <div className="about__srv-visual">
            <div className="about__srv-img-glow" style={{ background: `radial-gradient(circle, ${srv.accent}15, transparent 60%)` }} />
            <img src={srv.img} alt={srv.title} loading={i < 3 ? 'eager' : 'lazy'} />
            <div className="about__srv-img-border" style={{ '--border-accent': srv.accent }} />
            <span className="about__srv-img-num">{srv.num}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
