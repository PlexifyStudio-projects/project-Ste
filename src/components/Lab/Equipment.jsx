import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ITEMS = [
  { name: 'Illumina NovaSeq X Plus', cat: 'SECUENCIACIÓN' },
  { name: 'Oxford Nanopore PromethION', cat: 'LONG-READ' },
  { name: '10x Genomics Chromium X', cat: 'SINGLE-CELL' },
  { name: 'NVIDIA DGX A100', cat: 'COMPUTE' },
  { name: 'Hamilton STAR', cat: 'AUTOMATIZACIÓN' },
  { name: 'Beckman Biomek i7', cat: 'ROBÓTICA' },
  { name: 'Leica SP8 Confocal', cat: 'MICROSCOPÍA' },
  { name: 'BD FACSAria III', cat: 'CITOMETRÍA' },
];

export default function Equipment() {
  const ref = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.lab__eq-card', { y: 50, opacity: 0, scale: 0.92 });
      ScrollTrigger.batch('.lab__eq-card', {
        onEnter: (els) => gsap.to(els, {
          y: 0, opacity: 1, scale: 1,
          stagger: 0.1, duration: 0.8, ease: 'back.out(1.4)',
        }),
        start: 'top 88%',
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div className="lab__eq" ref={ref}>
      <div className="lab__eq-split">
        <div className="lab__eq-left">
          <span className="lab__eq-tag">Stack tecnológico</span>
          <h3 className="lab__eq-title">
            Tecnología que impulsa<br />
            <span>el descubrimiento.</span>
          </h3>
          <div className="lab__eq-list">
            {ITEMS.map((item) => (
              <div key={item.name} className="lab__eq-card">
                <span className="lab__eq-card-dot" />
                <span className="lab__eq-card-cat">{item.cat}</span>
                <span className="lab__eq-card-name">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lab__eq-right" />
      </div>
    </div>
  );
}
