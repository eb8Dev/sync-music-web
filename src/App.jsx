import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import Demo from "./components/Demo";

function App() {
  return (
    <div className="bg-[#0B0E14] text-white overflow-x-hidden relative min-h-screen">
      <div className="noise-bg" />
      <Navbar />
      <Hero />
      <Demo />
      <Features />
      <HowItWorks />
      <CTA />
      <Footer />
    </div>
  );
}

export default App;