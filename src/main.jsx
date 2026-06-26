import React,{useMemo,useState}from'react';
import{createRoot}from'react-dom/client';
import{Activity,BarChart3,Boxes,Building2,Camera,ClipboardCheck,Gauge,Home,Menu,Search,Settings,ShieldCheck,Truck,Wrench,X}from'lucide-react';
import'./styles.css';

const demoAssets=[
{tag:'0005',name:'Concrete Floor Grinder',type:'Grinder',status:'Rented',customer:'Big Tex Storage',checkedOut:'2026-06-24',due:'2026-06-28',health:82},
{tag:'0021',name:'F36 Vacuum',type:'Vacuum',status:'Rented',customer:'ABC Flooring',checkedOut:'2026-06-25',due:'2026-06-27',health:96},
{tag:'0011',name:'GX630 Generator',type:'Generator',status:'Available',customer:'',checkedOut:'',due:'',health:91},
{tag:'0015',name:'Propane Tank',type:'Propane Tank',status:'Available',customer:'',checkedOut:'',due:'',health:88},
{tag:'0038',name:'Auto Scrubber',type:'Autoscrubber',status:'Under Repair',customer:'',checkedOut:'',due:'',health:54}
];
const demoRepairs=[
{id:'RT-1042',tag:'0038',issue:'Brush motor not engaging',status:'Open',priority:'High'},
{id:'RT-1041',tag:'0005',issue:'Check belt tension',status:'Waiting on Parts',priority:'Medium'},
{id:'RT-1039',tag:'0021',issue:'Replace hose cuff',status:'Complete',priority:'Low'}
];
const nav=[['dashboard',Home,'Dashboard'],['assets',Boxes,'Assets'],['rentals',Truck,'Rentals'],['repairs',Wrench,'Repairs'],['inspections',ClipboardCheck,'Inspections'],['photos',Camera,'Photos'],['reports',BarChart3,'Reports'],['admin',Settings,'Admin']];

function App(){
const[page,setPage]=useState('dashboard'),[menuOpen,setMenuOpen]=useState(false),[query,setQuery]=useState('');
const results=useMemo(()=>{const q=query.trim().toLowerCase();return q?demoAssets.filter(a=>`${a.tag} ${a.name} ${a.type} ${a.status} ${a.customer}`.toLowerCase().includes(q)):[]},[query]);
return <div className="app">
<aside className={menuOpen?'side open':'side'}>
<div className="brand"><div className="mark">BC</div><div><b>BC Fleet</b><small>by BC Digital</small></div><button className="closeSide" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
<nav>{nav.map(([id,Icon,label])=><button key={id} className={page===id?'active':''} onClick={()=>{setPage(id);setMenuOpen(false)}}><Icon size={20}/>{label}</button>)}</nav>
<div className="sideFoot"><ShieldCheck size={18}/><span>Commercial fleet platform</span></div>
</aside>
<main>
<header className="topbar"><button className="hamburger" onClick={()=>setMenuOpen(true)}><Menu/></button><div className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Universal search: asset, customer, repair..."/></div><button className="primaryBtn">New Rental</button></header>
{query&&<section className="searchResults"><h3>Search Results</h3>{results.length?results.map(a=><AssetRow key={a.tag} asset={a}/>):<p className="muted">No matching assets.</p>}</section>}
{!query&&page==='dashboard'&&<Dashboard/>}
{!query&&page==='assets'&&<Assets/>}
{!query&&page==='rentals'&&<Rentals/>}
{!query&&page==='repairs'&&<Repairs/>}
{!query&&page==='inspections'&&<Placeholder title="Inspections" icon={ClipboardCheck} text="Return inspections, damage notes, customer signatures, and condition photos."/>}
{!query&&page==='photos'&&<Placeholder title="Photos" icon={Camera} text="Asset photos, return photos, damage photos, repair photos, and signature images."/>}
{!query&&page==='reports'&&<Reports/>}
{!query&&page==='admin'&&<Placeholder title="Admin" icon={Settings} text="Users, roles, company settings, billing, integrations, imports, and audit controls."/>}
</main></div>}

function Dashboard(){const rented=demoAssets.filter(a=>a.status==='Rented'),available=demoAssets.filter(a=>a.status==='Available'),underRepair=demoAssets.filter(a=>a.status==='Under Repair');return <div className="page"><div className="pageTitle"><div><h1>Fleet Command Center</h1><p>Track rentals, repairs, inspections, photos, and asset health from one dashboard.</p></div><button className="ghostBtn"><Activity size={18}/>Live Activity</button></div><div className="metrics"><Metric title="Currently Rented" value={rented.length} icon={Truck}/><Metric title="Available Assets" value={available.length} icon={Boxes}/><Metric title="Open Repairs" value={underRepair.length+1} icon={Wrench} tone="orange"/><Metric title="Avg Asset Health" value="82%" icon={Gauge} tone="green"/></div><div className="grid"><section className="card"><h2>Rented Equipment</h2>{rented.map(a=><AssetRow key={a.tag} asset={a}/>)}</section><section className="card"><h2>Recent Repairs</h2>{demoRepairs.map(r=><RepairRow key={r.id} r={r}/>)}</section></div></div>}
function Assets(){return <div className="page"><div className="pageTitle"><div><h1>Assets</h1><p>Commercial-grade tracking with repair history, rental history, photos, and health scoring.</p></div><button className="primaryBtn">Add Asset</button></div><section className="card">{demoAssets.map(a=><AssetRow key={a.tag} asset={a}/>)}</section></div>}
function Rentals(){return <div className="page"><div className="pageTitle"><div><h1>Rentals</h1><p>Checkout dates, expected returns, customer grouping, and overdue alerts.</p></div><button className="primaryBtn">Check Out</button></div><section className="card">{demoAssets.filter(a=>a.status==='Rented').map(a=><AssetRow key={a.tag} asset={a}/>)}</section></div>}
function Repairs(){return <div className="page"><div className="pageTitle"><div><h1>Repairs</h1><p>Work orders, parts, labor, photos, technician notes, and future Acumatica sync.</p></div><button className="primaryBtn">New Repair</button></div><section className="card">{demoRepairs.map(r=><RepairRow key={r.id} r={r}/>)}</section></div>}
function Reports(){return <div className="page"><div className="pageTitle"><div><h1>Reports</h1><p>Turn fleet data into business decisions.</p></div></div><div className="reportGrid"><ReportCard icon={BarChart3} title="Utilization" text="See which assets make money and which sit unused."/><ReportCard icon={Wrench} title="Repair Cost" text="Find machines that cost too much to keep running."/><ReportCard icon={Gauge} title="Asset Health" text="Score every asset based on repairs, downtime, and rental history."/><ReportCard icon={Building2} title="Customer Activity" text="Track rentals, returns, repairs, and usage by customer."/></div></div>}
function Placeholder({title,text,icon:Icon}){return <div className="page"><section className="placeholder"><Icon size={54}/><h1>{title}</h1><p>{text}</p><button className="primaryBtn">Build This Module</button></section></div>}
function Metric({title,value,icon:Icon,tone='blue'}){return <section className={`metric ${tone}`}><div><span>{title}</span><b>{value}</b></div><Icon size={30}/></section>}
function RepairRow({r}){return <div className="repairRow"><div><b>{r.id}</b><p>{r.tag} — {r.issue}</p></div><span className={`pill ${r.priority.toLowerCase()}`}>{r.status}</span></div>}
function AssetRow({asset}){return <div className="assetRow"><div className="assetMain"><span className={`status ${asset.status.replace(/\s/g,'')}`}>{asset.status}</span><div><b>{asset.tag}</b><p>{asset.name} · {asset.type}</p></div></div><div className="assetDetails"><div><small>Customer</small><span>{asset.customer||'—'}</span></div><div><small>Checked Out</small><span>{asset.checkedOut||'—'}</span></div><div><small>Expected Return</small><span>{asset.due||'—'}</span></div><div><small>Health</small><span>{asset.health}%</span></div></div></div>}
function ReportCard({icon:Icon,title,text}){return <section className="reportCard"><Icon size={30}/><h3>{title}</h3><p>{text}</p></section>}
createRoot(document.getElementById('root')).render(<App/>);
