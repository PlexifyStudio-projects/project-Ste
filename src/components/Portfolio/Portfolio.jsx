const PROJECTS = [
  {
    title: 'Proyecto Genoma Humano 2.0',
    description: 'Secuenciación completa de 100,000 genomas para crear el mapa genético más detallado de Latinoamérica.',
    tags: ['Genómica', 'Big Data', 'IA'],
    stat: '100K genomas',
  },
  {
    title: 'Terapia Génica Oncológica',
    description: 'Desarrollo de tratamientos personalizados contra el cáncer basados en el perfil genético del paciente.',
    tags: ['CRISPR', 'Oncología', 'Investigación'],
    stat: '94% eficacia',
  },
  {
    title: 'BioBank Nacional',
    description: 'Infraestructura de almacenamiento criogénico y digital para muestras genéticas a escala nacional.',
    tags: ['Infraestructura', 'Criopreservación', 'Cloud'],
    stat: '2M muestras',
  },
  {
    title: 'NeuroGen — Enfermedades Raras',
    description: 'Plataforma de diagnóstico para identificar más de 7,000 enfermedades genéticas raras en 48 horas.',
    tags: ['Diagnóstico', 'Machine Learning', 'Neurociencia'],
    stat: '7K+ enfermedades',
  },
];

function Portfolio() {
  return (
    <section className="portfolio" id="portafolio">
      <div className="portfolio__container">
        <div className="portfolio__header">
          <span className="portfolio__label">Investigación</span>
          <h2 className="portfolio__title">
            Proyectos que{' '}
            <span className="portfolio__title-accent">cambian el mundo</span>
          </h2>
        </div>

        <div className="portfolio__grid">
          {PROJECTS.map(({ title, description, tags, stat }) => (
            <article key={title} className="portfolio__card">
              <div className="portfolio__card-top">
                <span className="portfolio__card-stat">{stat}</span>
              </div>
              <div className="portfolio__card-body">
                <div className="portfolio__card-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="portfolio__card-tag">{tag}</span>
                  ))}
                </div>
                <h3 className="portfolio__card-title">{title}</h3>
                <p className="portfolio__card-description">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Portfolio;
