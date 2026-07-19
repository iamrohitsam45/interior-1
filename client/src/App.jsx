import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ClientLogos from "./components/ClientLogos";
import ProjectsHandled from "./components/ProjectsHandled";
import Gallery from "./components/Gallery";
import Pricing from "./components/Pricing";
import Dashboard from "./components/Dashboard";
import Contact from "./components/Contact";
import VisitUs from "./components/VisitUs";
import Footer from "./components/Footer";
import "./App.css";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <ClientLogos />
        <ProjectsHandled />
        <Gallery />
        <Pricing />
        <Dashboard />
        <Contact />
      </main>
      <VisitUs />
      <Footer />
    </>
  );
}
