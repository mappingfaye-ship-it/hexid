import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil, X, Save, RefreshCw, FileText, CalendarDays, MessageSquare, ShieldAlert } from "lucide-react";
import { createRecord, listRecords, removeRecord, updateRecord } from "../lib/data";
import type { MemberProfile } from "../lib/auth";

const modules: Record<string,{title:string;collection:string;description:string;permission:string;fields:Array<{key:string;label:string;type?:string}>}> = {
  projects:{title:"Projets",collection:"projects",description:"Centralisez les prestations, leur avancement et les informations opérationnelles.",permission:"projects.read",fields:[{key:"name",label:"Nom du projet"},{key:"reference",label:"Référence"},{key:"clientName",label:"Client"},{key:"status",label:"Statut"},{key:"eventDate",label:"Date de prestation",type:"date"},{key:"description",label:"Description"}]},
  requests:{title:"Demandes clients",collection:"requests",description:"Retrouvez les demandes entrantes et qualifiez les prochaines prestations.",permission:"requests.read",fields:[{key:"name",label:"Nom du demandeur"},{key:"email",label:"E-mail"},{key:"phone",label:"Téléphone"},{key:"serviceType",label:"Type de prestation"},{key:"description",label:"Description"},{key:"desiredDate",label:"Date souhaitée",type:"date"}]},
  clients:{title:"Clients & contacts",collection:"clients",description:"Une base centralisée des clients et de leurs coordonnées.",permission:"clients.read",fields:[{key:"name",label:"Nom / entreprise"},{key:"contact",label:"Interlocuteur"},{key:"email",label:"E-mail"},{key:"phone",label:"Téléphone"},{key:"address",label:"Adresse"},{key:"notes",label:"Notes"}]},
  equipment:{title:"Matériel",collection:"equipment",description:"Inventaire centralisé du matériel, de son état et de sa propriété.",permission:"equipment.read",fields:[{key:"name",label:"Désignation"},{key:"reference",label:"Référence"},{key:"category",label:"Catégorie"},{key:"quantity",label:"Quantité",type:"number"},{key:"owner",label:"Propriétaire"},{key:"condition",label:"État"}]},
  calendar:{title:"Calendrier",collection:"events",description:"Événements et rendez-vous enregistrés dans le calendrier interne.",permission:"calendar.read",fields:[{key:"title",label:"Événement"},{key:"startAt",label:"Date de début",type:"datetime-local"},{key:"endAt",label:"Date de fin",type:"datetime-local"},{key:"location",label:"Lieu"},{key:"projectName",label:"Projet associé"}]},
  tasks:{title:"Tâches",collection:"tasks",description:"Organisez le travail et suivez les échéances.",permission:"tasks.read",fields:[{key:"title",label:"Intitulé"},{key:"description",label:"Description"},{key:"status",label:"Statut"},{key:"dueDate",label:"Échéance",type:"date"},{key:"priority",label:"Priorité"}]},
  documents:{title:"Documents",collection:"documents",description:"Références documentaires associées aux projets. Le dépôt de fichiers Storage est à finaliser.",permission:"documents.read",fields:[{key:"name",label:"Nom du document"},{key:"category",label:"Catégorie"},{key:"projectId",label:"Identifiant du projet"},{key:"notes",label:"Notes"}]},
  finance:{title:"Finances",collection:"transactions",description:"Suivi des opérations financières. Accès réservé aux membres autorisés.",permission:"finance.read",fields:[{key:"label",label:"Libellé"},{key:"type",label:"Type (recette/dépense)"},{key:"amount",label:"Montant (€)",type:"number"},{key:"projectId",label:"Projet associé"},{key:"date",label:"Date",type:"date"}]},
  team:{title:"Équipe & prestataires",collection:"providers",description:"Répertoire des intervenants internes et externes.",permission:"team.read",fields:[{key:"name",label:"Nom"},{key:"role",label:"Fonction"},{key:"email",label:"E-mail"},{key:"phone",label:"Téléphone"},{key:"type",label:"Type (membre/prestataire)"}]},
  messages:{title:"Messagerie",collection:"conversations",description:"Les conversations privées sont protégées par leurs listes de membres. L'interface de chat temps réel sera activée dans une prochaine étape.",permission:"messages.read",fields:[{key:"title",label:"Nom de la conversation"},{key:"description",label:"Description"}]},
  movements:{title:"Sorties & retours",collection:"equipment_movements",description:"Préparation des mouvements de matériel. Les validations de sortie et de retour nécessitent le module dédié.",permission:"equipment.read",fields:[{key:"projectName",label:"Projet"},{key:"responsible",label:"Responsable"},{key:"date",label:"Date",type:"date"},{key:"notes",label:"Observations"}]},
  settings:{title:"Paramètres",collection:"users",description:"Profil utilisateur et accès. Les opérations d'administration doivent passer par les fonctions serveur.",permission:"settings.read",fields:[{key:"displayName",label:"Nom affiché"},{key:"phone",label:"Téléphone"}]}
};
export default function ModulePage({profile}:{profile:MemberProfile}) {
  const slug=window.location.pathname.split("/")[1] || "";
  const config=modules[slug];
  const [records,setRecords]=useState<Array<Record<string,any>>>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [search,setSearch]=useState("");
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState<Record<string,any>|null>(null);
  const [form,setForm]=useState<Record<string,string>>({});
  const canWrite=profile.role==="admin" || !!profile.permissions?.[config ? config.permission.replace(".read",".create") : ""];
  const canDelete=profile.role==="admin" || !!profile.permissions?.[config ? config.permission.replace(".read",".delete") : ""];
  async function refresh(){if(!config)return;setLoading(true);setError("");try{setRecords(await listRecords(config.collection,200));}catch(e){setError(e instanceof Error?e.message:"Impossible de charger les données. Vérifie les droits et les index Firestore.");}finally{setLoading(false);}}
  useEffect(()=>{refresh()},[slug]);
  const filtered=useMemo(()=>records.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())),[records,search]);
  if(!config)return <div className="panel"><h2>Module non disponible</h2><p>Cette rubrique n'est pas configurée.</p></div>;
  function openNew(){setEditing(null);setForm({});setModal(true);}
  function openEdit(r:Record<string,any>){setEditing(r);const f:Record<string,string>={};config.fields.forEach(x=>f[x.key]=r[x.key]??"");setForm(f);setModal(true);}
  async function save(e:React.FormEvent){e.preventDefault();const data:Record<string,any>={...form};config.fields.filter(f=>f.type==="number").forEach(f=>data[f.key]=Number(data[f.key]||0));try{if(editing)await updateRecord(config.collection,editing.id,data);else await createRecord(config.collection,data);setModal(false);await refresh();}catch(err){setError(err instanceof Error?err.message:"Enregistrement refusé. Vérifie les permissions Firebase.");}}
  async function del(id:string){if(!confirm("Supprimer définitivement cet élément ?"))return;try{await removeRecord(config.collection,id);await refresh();}catch(err){setError(err instanceof Error?err.message:"Suppression impossible.");}}
  return <div>
    <div className="page-heading"><div><span className="eyebrow">GESTION HEXID</span><h1>{config.title}</h1><p>{config.description}</p></div>{canWrite&&<button className="primary-button compact" onClick={openNew}><Plus size={16}/> Ajouter</button>}</div>
    <section className="panel data-panel">
      <div className="data-toolbar"><div className="search-field"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Rechercher dans ${config.title.toLowerCase()}…`}/></div><button className="icon-button" onClick={refresh} title="Actualiser"><RefreshCw size={17}/></button><span className="count-label">{filtered.length} élément(s)</span></div>
      {error&&<div className="error-box">{error}</div>}
      {loading?<div className="empty-state"><RefreshCw className="spin"/><span>Chargement des données…</span></div>:filtered.length===0?<div className="empty-state"><FileText size={25}/><b>Aucun élément</b><span>Les données disponibles apparaîtront ici après leur création.</span></div>:
      <div className="table-wrap"><table><thead><tr>{config.fields.slice(0,5).map(f=><th key={f.key}>{f.label}</th>)}<th>Mis à jour</th><th></th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}>{config.fields.slice(0,5).map(f=><td key={f.key}>{String(r[f.key]??"—")}</td>)}<td>{r.updatedAt?.toDate? r.updatedAt.toDate().toLocaleDateString("fr-FR"):"—"}</td><td className="row-actions">{canWrite&&<button onClick={()=>openEdit(r)} title="Modifier"><Pencil size={15}/></button>}{canDelete&&<button onClick={()=>del(r.id)} title="Supprimer"><Trash2 size={15}/></button>}</td></tr>)}</tbody></table></div>}
    </section>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal-card" onSubmit={save}><div className="modal-heading"><div><span className="eyebrow">{editing?"MODIFICATION":"NOUVEL ÉLÉMENT"}</span><h2>{editing?"Modifier":"Ajouter"} — {config.title}</h2></div><button type="button" className="icon-button" onClick={()=>setModal(false)}><X/></button></div><div className="form-grid">{config.fields.map(f=><label key={f.key} className={f.key==="description"||f.key==="notes"?"full-field":""}>{f.label}<input type={f.type||"text"} value={form[f.key]||""} onChange={e=>setForm({...form,[f.key]:e.target.value})}/></label>)}</div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Annuler</button><button className="primary-button"><Save size={16}/> Enregistrer</button></div></form></div>}
  </div>;
}
