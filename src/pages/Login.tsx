import { useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
export default function Login({ onLogin, message }: { onLogin: (id: string, password: string) => Promise<void>; message?: string }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(message || "");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await onLogin(identifier, password); } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible. Vérifie tes identifiants.");
    } finally { setBusy(false); }
  }
  return <main className="login-page">
    <section className="login-panel">
      <div className="login-brand"><span className="brand-mark">H</span><div><b>HEXID</b><small>MAPPING</small></div></div>
      <div className="login-intro"><span className="eyebrow">ESPACE DE GESTION</span><h1>Bienvenue<br/>dans votre espace.</h1><p>Connectez-vous pour retrouver vos projets, votre équipe et votre matériel.</p></div>
      <form onSubmit={submit} className="login-form">
        <label>Identifiant ou adresse e-mail<input autoComplete="username" value={identifier} onChange={e=>setIdentifier(e.target.value)} required placeholder="ex. ethan.morgado"/></label>
        <label>Mot de passe<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Votre mot de passe"/></label>
        {error && <div className="error-box">{error}</div>}
        <button className="primary-button" disabled={busy}>{busy ? "Connexion…" : "Se connecter"} <ArrowRight size={17}/></button>
      </form>
      <div className="login-foot"><LockKeyhole size={14}/> Accès réservé aux membres autorisés</div>
    </section>
    <aside className="login-visual"><div className="visual-grid"></div><div className="visual-copy"><span>HEXID MAPPING</span><h2>Donnons vie<br/>à vos façades.</h2><p>La création prend une autre dimension.</p></div><div className="visual-bottom">GESTION · PRODUCTION · ÉVÉNEMENTIEL</div></aside>
  </main>;
}
