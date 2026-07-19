import { useEffect, useState } from "react";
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
import AuthPage from "./components/AuthPage";
import InteriorDesignStudio from "./components/InteriorDesignStudio";
import { getAuthUser, setAuthUser } from "./lib/api";
import "./App.css";

export default function App() {
  const [authUser, setAuthUserState] = useState(getAuthUser());
  const [activeView, setActiveView] = useState("home");

  useEffect(() => {
    const syncAuth = () => setAuthUserState(getAuthUser());
    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth:changed", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth:changed", syncAuth);
    };
  }, []);

  const handleAuth = (user) => {
    setAuthUser(user);
    setAuthUserState(user);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authMode = params.get("auth");
    const username = params.get("username");
    const role = params.get("role");

    if (authMode === "google" && username) {
      handleAuth({ username, role: role || "manager" });
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete("auth");
      nextUrl.searchParams.delete("username");
      nextUrl.searchParams.delete("role");
      window.history.replaceState({}, "", nextUrl.toString());
    }
  }, []);

  const handleLogout = () => {
    setAuthUser(null);
    setAuthUserState(null);
    window.dispatchEvent(new Event("auth:changed"));
  };

  if (!authUser) {
    return <AuthPage onAuth={handleAuth} />;
  }

  if (activeView === "studio") {
    return (
      <>
        <Navbar activeView={activeView} onNavigate={setActiveView} />
        <InteriorDesignStudio onBack={() => setActiveView("home")} />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar activeView={activeView} onNavigate={setActiveView} />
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
