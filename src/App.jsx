import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Lab from './components/Lab/Lab';
import Equipment from './components/Lab/Equipment';
import DNABackground from './components/Lab/DNABackground';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';

function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Lab />
        {/* Dark zone: DNA helix covers Equipment + Contact + Footer */}
        <div className="dark-zone">
          <DNABackground />
          <Equipment />
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}

export default App;
