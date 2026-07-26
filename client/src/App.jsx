import { useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/clerk-react";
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
  const { isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();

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

  // Call this from any logout button. It clears local state AND
  // ends the Clerk session, so both sources of truth stay in sync.
  const handleLogout = async () => {
    setAuthUser(null);
    setAuthUserState(null);
    window.dispatchEvent(new Event("auth:changed"));

    if (isSignedIn) {
      await signOut();
    }
  };

  // Safety net: if the Clerk session ends for any reason (a
  // SignOutButton elsewhere, session expiry, etc.) but local
  // authUser wasn't cleared, clear it so App falls back to AuthPage.
  useEffect(() => {
    if (isLoaded && !isSignedIn && authUser) {
      setAuthUser(null);
      setAuthUserState(null);
    }
  }, [isLoaded, isSignedIn, authUser]);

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

  if (!isLoaded) {
    return null;
  }

  if (!authUser) {
    return <AuthPage onAuth={handleAuth} />;
  }

  if (activeView === "studio") {
    return (
      <>
        <Navbar activeView={activeView} onNavigate={setActiveView} onLogout={handleLogout} />
        <InteriorDesignStudio onBack={() => setActiveView("home")} />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar activeView={activeView} onNavigate={setActiveView} onLogout={handleLogout} />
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