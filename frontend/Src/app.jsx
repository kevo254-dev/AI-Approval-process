/*
Instant Approval — Dashboard UI (React + Tailwind)

How to use:
1) Create a new React project (Vite recommended):
   npm create vite@latest instant-approval -- --template react
   cd instant-approval
2) Install Tailwind CSS (follow Tailwind docs). Quick setup:
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p
   // tailwind.config.cjs: set content to ['./index.html','./src/**/*.{js,jsx,ts,tsx}']
   // src/index.css: add @tailwind base; @tailwind components; @tailwind utilities;
3) Replace src/App.jsx with the contents of this file and import './index.css' in src/main.jsx
4) Start dev server: npm install && npm run dev

Notes:
- This file is a single-file dashboard skeleton. It uses Tailwind utility classes for layout, spacing, and colors.
- Replace the mock data and handlers with real API endpoints from your backend and ML services.
- Icons are inline SVGs to avoid extra dependencies.
- The design uses an architectural "blueprint" accent (deep-blue + grid) and engineering-style cards.

*/

import React, { useState, useEffect } from 'react';

export default function App() {
  // Mock project data
  const [projects, setProjects] = useState([{
    id: 'MK-001',
    title: 'MK Apartment Limited - Phase 1',
    status: 'Review',
    progress: 45,
    architect: 'Jane Mwangi',
    submitted: '2025-11-10'
  },{
    id: 'JM-002',
    title: 'Jonathan Maara School - Playground Gabions',
    status: 'Approved',
    progress: 100,
    architect: 'David Otieno',
    submitted: '2025-10-24'
  }]);

  const [selected, setSelected] = useState(projects[0]);
  const [checklist, setChecklist] = useState([
    { id: 1, label: 'Site location & coordinates', done: true },
    { id: 2, label: 'Topographic survey attached', done: true },
    { id: 3, label: 'Architectural drawings (floor plans)', done: false },
    { id: 4, label: 'Structural drawings', done: false },
    { id: 5, label: 'Drainage & sewage plan', done: false },
    { id: 6, label: 'Energy and ventilation report', done: false },
  ]);

  const [aiResult, setAiResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Set selected to first project when projects change
    setSelected(projects[0]);
  }, [projects]);

  function toggleChecklist(id) {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, done: !item.done } : item));
  }

  function mockUpload(file) {
    setUploading(true);
    // fake upload
    setTimeout(() => {
      setUploading(false);
      alert('File uploaded: ' + file.name);
    }, 1200);
  }

  function runAiAnalysis() {
    setAiResult({ status: 'Running...', issues: [] });
    // mock analysis delay
    setTimeout(() => {
      setAiResult({
        status: 'Done',
        issues: [
          { code: 'S-01', severity: 'High', message: 'Column reinforcement detail missing on level 2.' },
          { code: 'P-03', severity: 'Medium', message: 'Perimeter drainage slope < 2% in drawing.' }
        ],
        score: 72
      });
    }, 1800);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Blueprint overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-30" style={{backgroundImage: 'linear-gradient(#dbe7f4 1px, transparent 1px), linear-gradient(90deg, #dbe7f4 1px, transparent 1px)', backgroundSize: '48px 48px'}} />

      <div className="flex">
        <aside className="w-72 bg-white shadow-lg border-r sticky top-0 h-screen p-6 hidden md:block">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-md bg-gradient-to-br from-sky-700 to-indigo-600 flex items-center justify-center text-white font-bold">IA</div>
            <div>
              <h1 className="text-lg font-semibold">Instant Approval</h1>
              <p className="text-xs text-slate-500">Pre-Construction • Nairobi</p>
            </div>
          </div>

          <nav className="space-y-1">
            <NavItem label="Dashboard" active />
            <NavItem label="Projects" />
            <NavItem label="Checklists" />
            <NavItem label="Upload Plans" />
            <NavItem label="AI Analysis" />
            <NavItem label="Settings" />
          </nav>

          <div className="mt-6">
            <h3 className="text-xs text-slate-500 uppercase tracking-wide">Projects</h3>
            <ul className="mt-2 space-y-2">
              {projects.map(p => (
                <li key={p.id} className={`p-2 rounded-md cursor-pointer hover:bg-slate-50 ${selected?.id === p.id ? 'bg-slate-100 font-medium' : ''}`} onClick={() => setSelected(p)}>
                  <div className="text-sm">{p.title}</div>
                  <div className="text-xs text-slate-500">{p.id} • {p.status}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto text-xs text-slate-400 pt-6">
            © {new Date().getFullYear()} Instant Approval
            <div>Nairobi • Kenya</div>
          </div>
        </aside>

        <main className="flex-1 p-6">
          <TopBar />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Project header */}
              <div className="bg-white rounded-2xl shadow p-6 border">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-semibold">{selected?.title}</h2>
                    <div className="text-sm text-slate-500 mt-1">{selected?.id} • Submitted {selected?.submitted} • Architect: {selected?.architect}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Status</div>
                    <div className="mt-1 inline-flex items-center gap-2">
                      <StatusPill status={selected?.status} />
                      <div className="text-2xl font-semibold">{selected?.progress}%</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border bg-slate-50">
                    <h4 className="text-sm font-medium">Project Snapshot</h4>
                    <p className="text-sm text-slate-600 mt-2">Quick access to top-level documents, approvals and notes.</p>
                    <div className="mt-4 flex gap-2">
                      <button className="px-3 py-1 rounded bg-indigo-600 text-white text-sm">View Documents</button>
                      <button className="px-3 py-1 rounded border text-sm">Add Note</button>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border bg-slate-50">
                    <h4 className="text-sm font-medium">Last Actions</h4>
                    <ul className="mt-3 text-sm text-slate-700 space-y-2">
                      <li>Structural review requested • 2 days ago</li>
                      <li>Architect uploaded revised plans • 5 days ago</li>
                      <li>Topographic survey approved • 12 days ago</li>
                    </ul>
                  </div>
                </div>

              </div>

              {/* Plan preview + checklist */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl p-4 shadow border">
                  <h3 className="text-lg font-semibold">Plan Preview</h3>
                  <div className="mt-3 border rounded-lg overflow-hidden h-72 flex items-center justify-center text-slate-400">
                    {/* Placeholder for drawings or embedded viewer */}
                    <div className="text-center">
                      <svg width="120" height="80" viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="120" height="80" rx="6" fill="#f1f5f9" stroke="#e2e8f0" />
                        <path d="M8 64L24 40L40 56L56 32L72 48L88 24L112 64" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="mt-3 text-sm">Drag & drop or upload CAD/PDF plans to preview</div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <FileUpload onUpload={mockUpload} uploading={uploading} />
                    <button className="px-4 py-2 rounded border">Download package</button>
                    <button className="px-4 py-2 rounded bg-emerald-600 text-white" onClick={runAiAnalysis}>Run AI Analysis</button>
                  </div>
                </div>

                <aside className="bg-white rounded-2xl p-4 shadow border">
                  <h3 className="font-semibold">Pre-Construction Checklist</h3>
                  <p className="text-xs text-slate-500 mt-1">Use this to track application completeness</p>
                  <ul className="mt-3 space-y-3">
                    {checklist.map(item => (
                      <li key={item.id} className="flex items-start gap-3">
                        <input id={`chk-${item.id}`} type="checkbox" checked={item.done} onChange={() => toggleChecklist(item.id)} className="mt-1" />
                        <label htmlFor={`chk-${item.id}`} className={`text-sm ${item.done ? 'text-slate-600 line-through' : 'text-slate-800'}`}>{item.label}</label>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 text-xs text-slate-500">Checklist completion: {Math.round((checklist.filter(c=>c.done).length / checklist.length)*100)}%</div>
                </aside>
              </div>

              {/* AI Analysis results */}
              <div className="bg-white rounded-2xl p-4 shadow border">
                <h3 className="text-lg font-semibold">AI Analysis</h3>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-3 border rounded">
                    <div className="text-xs text-slate-500">Status</div>
                    <div className="mt-1 font-medium">{aiResult?.status ?? 'Not run'}</div>
                  </div>
                  <div className="p-3 border rounded">
                    <div className="text-xs text-slate-500">Score</div>
                    <div className="mt-1 font-medium">{aiResult?.score ?? '—'}</div>
                  </div>
                  <div className="p-3 border rounded">
                    <div className="text-xs text-slate-500">Issues Found</div>
                    <div className="mt-1 font-medium text-rose-600">{aiResult?.issues?.length ?? 0}</div>
                  </div>
                </div>

                <div className="mt-4">
                  {aiResult?.issues?.length ? (
                    <ul className="space-y-2 text-sm">
                      {aiResult.issues.map(i => (
                        <li key={i.code} className="p-3 border rounded flex justify-between items-start">
                          <div>
                            <div className="font-medium">{i.message}</div>
                            <div className="text-xs text-slate-500">{i.code} • {i.severity}</div>
                          </div>
                          <div className="text-xs text-slate-400">Suggest: add reinforcement detail</div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-sm text-slate-500">No issues reported. Run analysis to get results.</div>
                  )}
                </div>

              </div>

            </div>

            {/* Right column: quick stats + activity */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-4 shadow border">
                <h4 className="text-sm font-semibold">Overview</h4>
                <div className="mt-3 space-y-3">
                  <Stat label="Active Projects" value={projects.length} />
                  <Stat label="Pending Reviews" value={projects.filter(p=>p.status==='Review').length} />
                  <Stat label="Avg Compliance" value={`78%`} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow border">
                <h4 className="text-sm font-semibold">Recent Activity</h4>
                <ul className="mt-3 text-sm text-slate-600 space-y-2">
                  <li>Engineer assigned to MK-001 • 1 day ago</li>
                  <li>New checklist created • 3 days ago</li>
                  <li>AI rules updated • 8 days ago</li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow border">
                <h4 className="text-sm font-semibold">Shortcuts</h4>
                <div className="mt-3 flex flex-col gap-2">
                  <button className="px-3 py-2 rounded text-left border">Create new project</button>
                  <button className="px-3 py-2 rounded text-left border">Bulk upload plans</button>
                  <button className="px-3 py-2 rounded text-left border">Export report (PDF)</button>
                </div>
              </div>

            </div>
          </div>

        </main>
      </div>
    </div>
  );
}


/* --- Small UI subcomponents --- */

function NavItem({ label, active }){
  return (
    <div className={`px-3 py-2 rounded-md flex items-center gap-3 cursor-pointer ${active ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
        <rect x="3" y="3" width="7" height="7" rx="1" stroke="#94a3b8" strokeWidth="1.2" />
        <rect x="14" y="3" width="7" height="7" rx="1" stroke="#94a3b8" strokeWidth="1.2" />
        <rect x="3" y="14" width="7" height="7" rx="1" stroke="#94a3b8" strokeWidth="1.2" />
        <rect x="14" y="14" width="7" height="7" rx="1" stroke="#94a3b8" strokeWidth="1.2" />
      </svg>
      <span className="text-sm">{label}</span>
    </div>
  );
}

function TopBar(){
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="text-sm text-slate-500">Welcome back,</div>
        <div className="text-xl font-semibold">John Gititu Mbugua</div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-sm text-slate-500">Nairobi • Admin</div>
        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">JG</div>
      </div>
    </div>
  );
}

function StatusPill({ status }){
  const map = {
    Approved: 'bg-emerald-100 text-emerald-700',
    Review: 'bg-amber-100 text-amber-700',
    Draft: 'bg-slate-100 text-slate-700'
  };
  return <span className={`px-3 py-1 rounded-full text-xs ${map[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>;
}

function FileUpload({ onUpload, uploading }){
  function handleChange(e){
    const f = e.target.files?.[0];
    if(f) onUpload(f);
  }
  return (
    <label className="flex items-center gap-3 cursor-pointer px-4 py-2 rounded border">
      <input type="file" className="hidden" onChange={handleChange} />
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3v9" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <span className="text-sm">{uploading ? 'Uploading...' : 'Upload plans'}</span>
    </label>
  );
}

function Stat({ label, value }){
  return (
    <div className="flex items-center justify-between">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
