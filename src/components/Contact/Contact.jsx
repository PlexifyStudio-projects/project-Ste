function Contact() {
  const handleSubmit = (e) => e.preventDefault();

  return (
    <section className="contact" id="contacto">
      <div className="contact__inner">
        {/* Left: CTA + Info */}
        <div className="contact__cta">
          <span className="contact__tag">Contacto</span>
          <h2 className="contact__title">
            Construyamos el futuro<br />
            <span>de la genómica.</span>
          </h2>
          <p className="contact__desc">
            Desde secuenciación de nueva generación hasta terapia génica.
            Cuéntanos tu proyecto y transformemos la medicina juntos.
          </p>
          <div className="contact__details">
            <a href="mailto:info@genesisdna.co" className="contact__detail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M22 7l-10 6L2 7"/></svg>
              <span>info@genesisdna.co</span>
            </a>
            <a href="tel:+573001234567" className="contact__detail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
              <span>+57 300 123 4567</span>
            </a>
            <div className="contact__detail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>Bogotá, Colombia</span>
            </div>
          </div>
        </div>

        {/* Right: Form */}
        <form className="contact__form" onSubmit={handleSubmit}>
          <div className="contact__form-row">
            <div className="contact__form-group">
              <label className="contact__form-label" htmlFor="name">Nombre</label>
              <input className="contact__form-input" type="text" id="name" placeholder="Tu nombre" required />
            </div>
            <div className="contact__form-group">
              <label className="contact__form-label" htmlFor="email">Email</label>
              <input className="contact__form-input" type="email" id="email" placeholder="tu@email.com" required />
            </div>
          </div>
          <div className="contact__form-group">
            <label className="contact__form-label" htmlFor="subject">Asunto</label>
            <input className="contact__form-input" type="text" id="subject" placeholder="Secuenciación, consultoría..." required />
          </div>
          <div className="contact__form-group">
            <label className="contact__form-label" htmlFor="message">Mensaje</label>
            <textarea className="contact__form-textarea" id="message" placeholder="Cuéntanos sobre tu proyecto..." required />
          </div>
          <button className="contact__form-submit" type="submit">
            <span>Enviar mensaje</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="18" height="18"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </form>
      </div>
    </section>
  );
}

export default Contact;
