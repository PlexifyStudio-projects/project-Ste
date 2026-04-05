const SERVICES = [
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4C7 4 11 8 12 12C13 16 17 20 17 20"/><path d="M17 4C17 4 13 8 12 12C11 16 7 20 7 20"/><line x1="8.5" y1="7" x2="15.5" y2="7" opacity="0.4"/><line x1="9" y1="12" x2="15" y2="12" opacity="0.4"/><line x1="8.5" y1="17" x2="15.5" y2="17" opacity="0.4"/></svg>,
    title: 'Secuenciación Genómica',
    description: 'Análisis completo de ADN con tecnología de última generación. Resultados precisos en tiempo récord.',
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4L10 4"/><path d="M12 4L12 11"/><circle cx="12" cy="14" r="3"/><path d="M9 14L4 19"/><path d="M3 20L20 20"/><path d="M17 11L17 20"/></svg>,
    title: 'Diagnóstico Molecular',
    description: 'Detección temprana de enfermedades genéticas mediante biomarcadores y análisis predictivo.',
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22C12 22 20 18 20 12V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4M12 16h.01"/></svg>,
    title: 'Medicina Personalizada',
    description: 'Tratamientos adaptados a tu perfil genético único. La medicina del futuro, hoy.',
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="M12 8v8"/><circle cx="12" cy="12" r="3" opacity="0.3"/></svg>,
    title: 'Investigación CRISPR',
    description: 'Edición genética de precisión para terapias innovadoras y desarrollo farmacéutico.',
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8l3 3-3 3"/><line x1="13" y1="16" x2="17" y2="16"/></svg>,
    title: 'Bioinformática',
    description: 'Procesamiento masivo de datos genómicos con inteligencia artificial y machine learning.',
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
    title: 'Genómica Poblacional',
    description: 'Estudios a gran escala para comprender la diversidad genética humana.',
  },
];

function Services() {
  return (
    <section className="services" id="servicios">
      <div className="services__container">
        <div className="services__header">
          <span className="services__label">Servicios</span>
          <h2 className="services__title">
            Ciencia que{' '}
            <span className="services__title-accent">transforma vidas</span>
          </h2>
          <p className="services__subtitle">
            Tecnología genómica de vanguardia al servicio de la salud humana.
          </p>
        </div>

        <div className="services__grid">
          {SERVICES.map(({ icon, title, description }) => (
            <article key={title} className="services__card">
              <div className="services__card-icon">{icon}</div>
              <h3 className="services__card-title">{title}</h3>
              <p className="services__card-description">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
