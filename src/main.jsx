
import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BarChart3, Boxes, CheckCircle2, FileUp, Home, Menu, Moon, Package, Plus, Search, Settings, Sun, Truck, Users, Wrench, X } from 'lucide-react';
import './styles.css';

const initialData = { assets: [], customers: [], parts: [], rentals: [], repairs: [] };

const nav = [
  ['dashboard', Home, 'Dashboard'],
  ['assets', Boxes, 'Assets'],
  ['customers', Users, 'Customers'],
  ['parts', Package, 'Parts'],
  ['rentals', Truck, 'Rentals'],
  ['repairs', Wrench, 'Repairs'],
  ['imports', FileUp, 'Import'],
  ['reports', BarChart3, 'Reports'],
  ['settings', Settings, 'Settings']
];

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('bcTheme') || 'light');
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [companyName, setCompanyName] = useState(() => localStorage.getItem('bcCompanyName') || '');
  const [data, setData] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bcFleetDemoData')) || initialData; }
    catch { return initialData; }
  });

  function saveData(next) {
    setData(next);
    localStorage.setItem('bcFleetDemoData', JSON.stringify(next));
  }

  function setAppTheme(next) {
    setTheme(next);
    localStorage.setItem('bcTheme', next);
  }

  function saveCompany(name) {
    setCompanyName(name);
    localStorage.setItem('bcCompanyName', name);
  }

  const totals = {
    assets: data.assets.length,
    customers: data.customers.length,
    parts: data.parts.length,
    rented: data.assets.filter(a => a.status === 'Rented').length,
    repairs: data.repairs.filter(r => r.status !== 'Complete').length
  };

  const universalResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const assetResults = data.assets
      .filter(a => `${a.tag} ${a.name} ${a.type} ${a.status} ${a.customer}`.toLowerCase().includes(q))
      .map(item => ({ type: 'Asset', title: item.tag || 'Asset', subtitle: `${item.name || ''} ${item.customer ? '· ' + item.customer : ''}` }));
    const customerResults = data.customers
      .filter(c => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q))
      .map(item => ({ type: 'Customer', title: item.name || 'Customer', subtitle: item.email || item.phone || '' }));
    const partResults = data.parts
      .filter(p => `${p.part_number} ${p.description}`.toLowerCase().includes(q))
      .map(item => ({ type: 'Part', title: item.part_number || 'Part', subtitle: item.description || '' }));
    return [...assetResults, ...customerResults, ...partResults].slice(0, 25);
  }, [query, data]);

  return (
    <div className={`app ${theme}`}>
      <aside className={menuOpen ? 'side open' : 'side'}>
        <div className="brand">
          <div className="mark">BC</div>
          <div><b>BC Fleet</b><small>by BC Digital</small></div>
          <button className="closeSide" onClick={() => setMenuOpen(false)}><X size={18}/></button>
        </div>
        <nav>
          {nav.map(([id, Icon, label]) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => { setPage(id); setMenuOpen(false); setQuery(''); }}>
              <Icon size={20}/>{label}
            </button>
          ))}
        </nav>
        <div className="sideFoot">{companyName || 'New Workspace'}</div>
      </aside>

      <main>
        <header className="topbar">
          <button className="hamburger" onClick={() => setMenuOpen(true)}><Menu/></button>
          <div className="search">
            <Search size={18}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search assets, customers, parts..." />
          </div>
          <button className="themeBtn" onClick={() => setAppTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </header>

        {query ? <SearchResults results={universalResults}/> : (
          <>
            {page === 'dashboard' && <Dashboard totals={totals} companyName={companyName} setCompanyName={saveCompany} setPage={setPage}/>}
            {page === 'assets' && <Module title="Assets" icon={Boxes} items={data.assets} emptyText="No assets yet. Add equipment manually or import a CSV." columns={['tag','name','type','status','customer']} />}
            {page === 'customers' && <Module title="Customers" icon={Users} items={data.customers} emptyText="No customers yet. Import your customer list or add customers manually." columns={['name','phone','email','company']} />}
            {page === 'parts' && <Module title="Parts" icon={Package} items={data.parts} emptyText="No parts yet. Import your parts list to enable repair tracking." columns={['part_number','description','price','cost']} />}
            {page === 'rentals' && <Module title="Rentals" icon={Truck} items={data.rentals} emptyText="No rentals yet. Check out equipment to start rental history." columns={['asset_tag','customer','checked_out','expected_return','status']} />}
            {page === 'repairs' && <Module title="Repairs" icon={Wrench} items={data.repairs} emptyText="No repair tickets yet. Create repairs from asset records." columns={['ticket','asset_tag','issue','status','priority']} />}
            {page === 'imports' && <ImportPage data={data} saveData={saveData}/>}
            {page === 'reports' && <Reports />}
            {page === 'settings' && <SettingsPage theme={theme} setTheme={setAppTheme} companyName={companyName} setCompanyName={saveCompany}/>}
          </>
        )}
      </main>
    </div>
  );
}

function Dashboard({ totals, companyName, setCompanyName, setPage }) {
  const [name, setName] = useState(companyName);

  if (!companyName) {
    return (
      <div className="page">
        <section className="welcome">
          <div className="badge">New Workspace</div>
          <h1>Welcome to BC Fleet</h1>
          <p>Start with a blank slate. Add your company name, then import assets, customers, and parts when you're ready.</p>
          <div className="setupBox">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Company or workspace name" />
            <button className="primaryBtn" onClick={() => setCompanyName(name || 'My Company')}>Create Workspace</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="pageTitle">
        <div>
          <h1>{companyName} Fleet Dashboard</h1>
          <p>No demo data. This workspace only shows what your company adds.</p>
        </div>
        <button className="primaryBtn" onClick={() => setPage('imports')}>Import Data</button>
      </div>

      <div className="metrics">
        <Metric title="Assets" value={totals.assets} icon={Boxes}/>
        <Metric title="Customers" value={totals.customers} icon={Users}/>
        <Metric title="Parts" value={totals.parts} icon={Package}/>
        <Metric title="Open Repairs" value={totals.repairs} icon={Wrench}/>
      </div>

      <section className="card">
        <h2>Getting Started</h2>
        <div className="steps">
          <Step done={totals.assets > 0} text="Import or add assets"/>
          <Step done={totals.customers > 0} text="Import customers"/>
          <Step done={totals.parts > 0} text="Import parts"/>
          <Step done={false} text="Invite users and assign roles"/>
        </div>
      </section>
    </div>
  );
}

function Metric({ title, value, icon: Icon }) {
  return <section className="metric"><div><span>{title}</span><b>{value}</b></div><Icon size={28}/></section>;
}

function Step({ done, text }) {
  return <div className="step">{done ? <CheckCircle2/> : <span className="emptyDot"/>}<span>{text}</span></div>;
}

function Module({ title, icon: Icon, items, emptyText, columns }) {
  return (
    <div className="page">
      <div className="pageTitle">
        <div><h1><Icon size={30}/> {title}</h1><p>{items.length ? `${items.length} records` : emptyText}</p></div>
        <button className="primaryBtn"><Plus size={18}/> Add {title.slice(0, -1)}</button>
      </div>
      <section className="card">
        {!items.length ? <EmptyState text={emptyText}/> : (
          <div className="tableWrap">
            <table>
              <thead><tr>{columns.map(c => <th key={c}>{label(c)}</th>)}</tr></thead>
              <tbody>{items.map((row, idx) => <tr key={idx}>{columns.map(c => <td key={c}>{String(row[c] ?? '—')}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="emptyState"><FileUp size={46}/><h3>Nothing here yet</h3><p>{text}</p></div>;
}

function ImportPage({ data, saveData }) {
  function handleFile(kind, file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result || ''));
      const next = { ...data, [kind]: rows };
      saveData(next);
      alert(`${rows.length} ${kind} imported into this workspace preview.`);
    };
    reader.readAsText(file);
  }

  return (
    <div className="page">
      <div className="pageTitle">
        <div><h1><FileUp size={30}/> Import Data</h1><p>Import CSV files for assets, customers, and parts.</p></div>
      </div>
      <div className="importGrid">
        <ImportCard title="Import Assets" example="tag,name,type,status,customer" onFile={file => handleFile('assets', file)}/>
        <ImportCard title="Import Customers" example="name,phone,email,company" onFile={file => handleFile('customers', file)}/>
        <ImportCard title="Import Parts" example="part_number,description,price,cost" onFile={file => handleFile('parts', file)}/>
      </div>
      <section className="card">
        <h2>Import Notes</h2>
        <p className="muted">Right now this starter stores imported preview data locally. Next we’ll connect this to Supabase so each company has isolated permanent data.</p>
      </section>
    </div>
  );
}

function ImportCard({ title, example, onFile }) {
  return (
    <section className="importCard">
      <FileUp size={34}/>
      <h3>{title}</h3>
      <p>CSV headers example:</p>
      <code>{example}</code>
      <label className="uploadBtn">Choose CSV<input type="file" accept=".csv,text/csv" onChange={e => onFile(e.target.files?.[0])}/></label>
    </section>
  );
}

function SearchResults({ results }) {
  return (
    <div className="page">
      <section className="card">
        <h2>Search Results</h2>
        {!results.length ? <p className="muted">No results found.</p> : results.map((r, i) => (
          <div className="resultRow" key={i}><span>{r.type}</span><b>{r.title}</b><p>{r.subtitle}</p></div>
        ))}
      </section>
    </div>
  );
}

function Reports() {
  return (
    <div className="page">
      <div className="pageTitle"><div><h1><BarChart3 size={30}/> Reports</h1><p>Reports will show utilization, repair costs, asset health, and customer activity once live data is connected.</p></div></div>
      <section className="card"><EmptyState text="No report data yet. Import assets and rentals to begin reporting."/></section>
    </div>
  );
}

function SettingsPage({ theme, setTheme, companyName, setCompanyName }) {
  const [name, setName] = useState(companyName);
  return (
    <div className="page">
      <div className="pageTitle"><div><h1>Settings</h1><p>Workspace appearance and company setup.</p></div></div>
      <section className="card settingsGrid">
        <div>
          <h3>Appearance</h3>
          <div className="toggleGroup">
            <button className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')}><Sun size={18}/> Light</button>
            <button className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')}><Moon size={18}/> Dark</button>
          </div>
        </div>
        <div>
          <h3>Workspace Name</h3>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Company name"/>
          <button className="primaryBtn" onClick={() => setCompanyName(name)}>Save Name</button>
        </div>
      </section>
    </div>
  );
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const headers = splitCsvLine(lines[0]).map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = splitCsvLine(line);
    const row = {};
    headers.forEach((h, i) => row[h] = values[i] ?? '');
    return row;
  });
}

function splitCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; continue; }
    if (ch === '"') { inQuotes = !inQuotes; continue; }
    if (ch === ',' && !inQuotes) { result.push(current); current = ''; continue; }
    current += ch;
  }
  result.push(current);
  return result;
}

function label(key) {
  return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

createRoot(document.getElementById('root')).render(<App/>);
