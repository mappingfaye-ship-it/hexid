import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./lib/firebase";
import { getProfile, login, type MemberProfile } from "./lib/auth";
import Shell from "./components/Shell";
import Login from "./pages/Login";
import ModulePage from "./pages/ModulePage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [user, setUser] = useState(auth.currentUser);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => onAuthStateChanged(auth, async current => {
    setUser(current);
    if (current) {
      try { setProfile(await getProfile(current.uid)); } catch (e) { console.error(e); setProfile(null); }
    } else setProfile(null);
    setLoading(false);
  }), []);

  async function handleLogin(identifier: string, password: string) {
    await login(identifier, password);
  }
  async function handleLogout() {
    await signOut(auth);
    navigate("/connexion");
  }
  if (loading) return <div className="loading-screen"><div className="brand-mark">H</div><span>Chargement de votre espace…</span></div>;
  if (!user || !profile) return location.pathname === "/connexion"
    ? <Login onLogin={handleLogin} /> : <Navigate to="/connexion" replace />;
  if (!profile.active) return <Login onLogin={handleLogin} message="Compte suspendu. Contacte un administrateur." />;
  return <Shell profile={profile} onLogout={handleLogout}>
    <Routes>
      <Route path="/" element={<Dashboard profile={profile} />} />
      <Route path="/:module" element={<ModulePage profile={profile} />} />
      <Route path="*" element={<Dashboard profile={profile} />} />
    </Routes>
  </Shell>;
}
