import { NavLink, useLocation } from "react-router-dom";
import { Bell, CalendarDays, ClipboardCheck, ContactRound, FileText, FolderKanban, LayoutDashboard, ListChecks, LogOut, Menu, MessageSquare, Package, Settings, Users, Wallet, Inbox, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { MemberProfile } from "../lib/auth";

const nav = [
  { label: "Vue d'ensemble", path: "/", icon: LayoutDashboard },
  { label: "Calendrier", path: "/calendar", icon: CalendarDays },
  { label: "Projets", path: "/projects", icon: FolderKanban },
  { label: "Demandes", path: "/requests", icon: Inbox },
  { label: "Clients", path: "/clients", icon: ContactRound },
  { label: "Matériel", path: "/equipment", icon: Package },
  { label: "Sorties & retours", path: "/movements", icon: ClipboardCheck },
  { label: "Documents", path: "/documents", icon: FileText },
  { label: "Finances", path: "/finance", icon: Wallet, permission: "finance.read" },
  { label: "Équipe", path: "/team", icon: Users },
  { label: "Tâches", path: "/tasks", icon: ListChecks },
  { label: "Messagerie", path: "/messages", icon: MessageSquare },
  { label: "Paramètres", path: "/settings", icon: Settings }
];
export default function Shell({ profile, onLogout, children }: { profile: MemberProfile; onLogout: ()=>void; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = nav.find(n=>n.path===location.pathname)?.label || "Espace de travail";
  const visible = nav.filter(n=>!n.permission || profile.role==="admin" || profile.permissions?.[n.permission]);
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="side-brand"><span className="brand-mark">H</span><div><b>HEXID</b><small>MAPPING</small></div></div>
      <div className="workspace-label">ESPACE DE TRAVAIL <ChevronDown size={13}/></div>
      <nav>{visible.map(item=>{const Icon=item.icon;return <NavLink key={item.path} to={item.path} end={item.path==="/"} onClick={()=>setMobileOpen(false)} className={({isActive})=>`nav-item ${isActive?"active":""}`}><Icon size={18}/><span>{item.label}</span></NavLink>})}</nav>
      <div className="sidebar-bottom"><div className="sidebar-tag">HEXID MAPPING <span>•</span> INTERNE</div><button className="logout-button" onClick={onLogout}><LogOut size={17}/> Déconnexion</button></div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Fermer le menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div className="breadcrumb">HEXID <span>/</span> {title}</div><div className="top-actions"><button className="icon-button" title="Notifications"><Bell size={18}/></button><div className="profile-chip"><div className="avatar">{(profile.displayName||"H").slice(0,1).toUpperCase()}</div><div><b>{profile.displayName}</b><small>{profile.role}</small></div></div></div></header>
      <div className="page-content">{children}</div>
    </main>
  </div>;
}
