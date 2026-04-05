import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ServiceSlider from './ServiceSlider';

gsap.registerPlugin(ScrollTrigger);

function About() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = titleRef.current?.querySelectorAll('.about__word');
      if (words) {
        gsap.fromTo(words, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: titleRef.current, start: 'top 80%' } });
      }
      ScrollTrigger.batch('.about__animate', {
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, stagger: 0.12, duration: 0.7, ease: 'power2.out', overwrite: true }),
        start: 'top 85%',
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="about" id="nosotros">
      <div className="about__intro">
        <span className="about__label">Sobre Genesis DNA Lab</span>
        <h2 ref={titleRef} className="about__title">
          <span className="about__word">Desciframos</span>{' '}
          <span className="about__word">el</span>{' '}
          <span className="about__word">lenguaje</span>{' '}
          <span className="about__word about__word--accent">de la vida.</span>
        </h2>
      </div>

      <div className="about__section">
        <div className="about__two-col">
          <div className="about__col about__animate">
            <span className="about__col-label">Nuestra mision</span>
            <p>Democratizar el acceso a la genomica de precision en Latinoamerica. Cada persona merece conocer su codigo genetico y acceder a medicina personalizada.</p>
          </div>
          <div className="about__col about__animate">
            <span className="about__col-label">Nuestra vision</span>
            <p>Ser el laboratorio de referencia en genomica del continente. Para 2030 buscamos haber secuenciado un millon de genomas latinoamericanos.</p>
          </div>
        </div>
      </div>

      <div className="about__section">
        <div className="about__stats-row">
          {[ ['3.2B', 'Pares de bases'], ['120+', 'Investigadores'], ['200K', 'Genomas'], ['99.9%', 'Precision'], ['15', 'Anos I+D'], ['42', 'Papers'] ].map(([n, l]) => (
            <div key={n} className="about__stat about__animate">
              <span className="about__stat-n">{n}</span>
              <span className="about__stat-l">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="about__section about__section--certs">
        <div className="about__animate" style={{ textAlign: 'center' }}>
          <span className="about__label">Certificaciones</span>
          <div className="about__certs">
            {['ISO 15189', 'CAP', 'CLIA', 'FDA Cleared', 'CE-IVD', 'GLP'].map((c) => (
              <span key={c} className="about__cert">{c}</span>
            ))}
          </div>
        </div>
      </div>

      <ServiceSlider />
    </section>
  );
}

export default About;
