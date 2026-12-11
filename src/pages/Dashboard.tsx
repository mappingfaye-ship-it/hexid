import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, FolderKanban, Package, Plus, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { countRecords, listRecords } from "../lib/data";
import type { MemberProfile } from "../lib/auth";
export default function Dashboard({ profile }: { profile: MemberProfile }) {
  const [counts,setCounts]=useState({projects:0,requests:0,equipment:0,tasks:0});
  const [projects,setProjects]=useState<Array<Record<string,any>>>([]);
  const [error,setError]=useState("");
  useEffect(()=>{let alive=true;(async()=>{
    try {
      const [p,r,e,t, recent]=await Promise.all([
        countRecords("projects"),countRecords("requests"),countRecords("equipment"),countRecords("tasks"),listRecords("projects",5)
      ]);
      if(alive){setCounts({projects:p,requests:r,equipment:e,tasks:t});setProjects(recent);}
    } catch { if(alive)setError("Certaines données ne sont pas accessibles. Vérifie les permissions Firestore."); }
  })();return()=>{alive=false}},[]);
  const cards=[
    {label:"Projets",value:counts.projects,icon:FolderKanban,path:"/projects",tone:"dark"},
    {label:"Demandes reçues",value:counts.requests,icon:Plus,path:"/requests",tone:""},
    {label:"Éléments matériel",value:counts.equipment,icon:Package,path:"/equipment",tone:""},
    {label:"Tâches",value:counts.tasks,icon:Clock3,path:"/tasks",tone:""}
  ];
  return <div>
    <div className="page-heading"><div><span className="eyebrow">VOTRE ACTIVITÉ</span><h1>Bonjour, {profile.displayName?.split(" ")[0] || "bienvenue"}.</h1><p>Voici ce qui se passe dans votre espace HEXID.</p></div><Link to="/projects" className="primary-button compact"><Plus size={16}/> Nouveau projet</Link></div>
    {error && <div className="error-box">{error}</div>}
    <section className="stats-grid">{cards.map(c=>{const Icon=c.icon;return <Link to={c.path} className={`stat-card ${c.tone}`} key={c.label}><div className="stat-top"><span>{c.label}</span><Icon size={18}/></div><strong>{c.value}</strong><div className="stat-bottom">Voir le module <ArrowUpRight size={15}/></div></Link>})}</section>
    <section className="dashboard-lower">
      <div className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">SUIVI OPÉRATIONNEL</span><h2>Projets récents</h2></div><Link to="/projects">Tout voir <ArrowUpRight size={15}/></Link></div>
        {projects.length===0 ? <div className="empty-state"><FolderKanban size={25}/><b>Aucun projet à afficher</b><span>Les projets enregistrés apparaîtront ici.</span><Link to="/projects" className="text-link">Accéder aux projets</Link></div> :
        <div className="record-list">{projects.map(p=><div className="record-row" key={p.id}><div className="record-icon"><FolderKanban size={17}/></div><div className="record-main"><b>{p.name || "Projet sans nom"}</b><small>{p.clientName || "Client non renseigné"}</small></div><span className="status-pill">{p.status || "À qualifier"}</span></div>)}</div>}
      </div>
      <div className="panel quick-panel"><span className="eyebrow">ACCÈS RAPIDE</span><h2>Vos outils</h2>
        <Link to="/calendar" className="quick-link"><CalendarDays size={18}/><span>Consulter le calendrier</span><ArrowUpRight size={15}/></Link>
        <Link to="/equipment" className="quick-link"><Package size={18}/><span>Gérer le matériel</span><ArrowUpRight size={15}/></Link>
        <Link to="/tasks" className="quick-link"><Clock3 size={18}/><span>Suivre les tâches</span><ArrowUpRight size={15}/></Link>
      </div>
    </section>
    <p className="dashboard-note">Les indicateurs affichent les données accessibles à votre compte. Les droits sont contrôlés par les règles Firebase.</p>
  </div>;
}
