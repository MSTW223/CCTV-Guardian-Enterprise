import React, { useState } from 'react';
import { Check, Copy, Database, Download } from 'lucide-react';
import { blueprintFiles, erdRelations, erdTables } from '../data/blueprintData';

export const BlueprintView: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'erd' | 'code' | 'design'>('erd');
  const [selectedFileId, setSelectedFileId] = useState(blueprintFiles[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile = blueprintFiles.find((f) => f.id === selectedFileId) || blueprintFiles[0];
  const tableMap = Object.fromEntries(erdTables.map((t) => [t.id, t]));

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.split('/').pop() || 'blueprint.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Enterprise Architecture, ERD &amp; Production Blueprints
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Full Monorepo Structure, PostgreSQL 16 ERD &amp; DDL, FastAPI Clean Architecture, Flutter Material 3, Docker Compose, CI/CD, QA &amp; Deployment Plans
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {[
          { id: 'erd', label: 'PostgreSQL Interactive ERD' },
          { id: 'code', label: 'Architecture & Code Files (7)' },
          { id: 'design', label: 'UI Design System & Wireframes' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTab(t.id as 'erd' | 'code' | 'design')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedTab === t.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {selectedTab === 'erd' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Database className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Entity Relationship Diagram (PostgreSQL 16 · Multi-Site 10,000+ Devices)</span>
            </div>
            <span className="text-xs font-mono text-slate-400">8 Core Tables · UUID PKs · Partitioned Logs</span>
          </div>

          <div className="w-full overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-950/50">
            <svg viewBox="0 0 1200 590" className="w-full min-w-[900px] h-[540px]">
              {/* Relation Connectors */}
              {erdRelations.map((rel) => {
                const fromT = tableMap[rel.from];
                const toT = tableMap[rel.to];
                if (!fromT || !toT) return null;
                const x1 = fromT.x + 115;
                const y1 = fromT.y + 60;
                const x2 = toT.x + 115;
                const y2 = toT.y + 60;
                return (
                  <g key={`${rel.from}-${rel.to}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#0284c7"
                      strokeOpacity="0.45"
                      strokeWidth="1.8"
                    />
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 - 4}
                      textAnchor="middle"
                      className="fill-sky-600 dark:fill-sky-400 text-[10px] font-mono font-semibold"
                    >
                      {rel.label}
                    </text>
                  </g>
                );
              })}

              {/* Table Boxes */}
              {erdTables.map((tbl) => {
                const boxH = 30 + tbl.columns.length * 18 + 8;
                return (
                  <g key={tbl.id} transform={`translate(${tbl.x}, ${tbl.y})`}>
                    <rect
                      width={230}
                      height={boxH}
                      rx={8}
                      className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
                      strokeWidth={1.5}
                    />
                    <rect width={230} height={28} rx={8} className="fill-slate-100 dark:fill-slate-800" />
                    <text
                      x={12}
                      y={18}
                      className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-semibold"
                    >
                      {tbl.name}
                    </text>
                    {tbl.columns.map((col, idx) => (
                      <g key={col.name} transform={`translate(12, ${44 + idx * 18})`}>
                        <text className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
                          {col.key ? `[${col.key}] ` : ''}
                          {col.name}
                        </text>
                        <text
                          x={206}
                          textAnchor="end"
                          className="fill-slate-400 text-[9px] font-mono"
                        >
                          {col.type}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {selectedTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1.5 h-fit">
            {blueprintFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedFileId(file.id)}
                className={`w-full text-start px-3 py-2.5 rounded-lg text-xs transition-colors ${
                  selectedFileId === file.id
                    ? 'bg-sky-600/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{file.category}</div>
                <div className="font-mono truncate mt-0.5">{file.filename}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {activeFile.filename}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activeFile.summary}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(activeFile.id, activeFile.content)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                >
                  {copiedId === activeFile.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === activeFile.id ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile(activeFile.filename, activeFile.content)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="p-5 text-xs font-mono bg-slate-950 text-slate-200 overflow-x-auto leading-relaxed max-h-[600px]">
              {activeFile.content}
            </pre>
          </div>
        </div>
      )}

      {selectedTab === 'design' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              UI Design System (Material 3 + Web Tokens)
            </h2>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Primary Brand Accent</span>
                <span className="font-mono">#0284C7 (Sky 600) / #0EA5E9</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Dark Surface Canvas</span>
                <span className="font-mono">#020617 (Slate 950) / #0F172A</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Light Surface Canvas</span>
                <span className="font-mono">#F8FAFC (Slate 50) / #FFFFFF</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Typography Pair</span>
                <span className="font-mono">Plus Jakarta Sans + IBM Plex Arabic + JetBrains Mono</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span>Severity Semantics</span>
                <span className="font-mono">Critical #E11D48 · High #D97706 · Nominal #16A34A</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Enterprise Screen Wireframe Blueprint
            </h2>
            <pre className="p-4 rounded-lg bg-slate-950 text-sky-300 font-mono text-[11px] leading-relaxed overflow-x-auto">
{`+----------------+----------------------------------------------------+
| CCTV Guardian  | [Breadcrumb / Site]  [Search IP/CVE] [Lang/Theme]  |
+----------------+----------------------------------------------------+
| Dashboard      | [KPI 1..4: Total | Cameras | DVR | NVR]            |
| Assets         | [KPI 5..8: Critical | High | Medium | Low]         |
| Cameras        |----------------------------------------------------|
| DVR / NVR      | [Vendor Dist.] | [Firmware Status] | [Risk Trend]  |
| Topology       |----------------------------------------------------|
| Vulnerabilities| [Security Posture & Compliance] | [Priority Queue] |
| Compliance     |----------------------------------------------------|
| Reports        |  Click Row -> 9-Tab Device Details Inspector:      |
| Alerts         |  Overview | Security | Vulns | Network | Services  |
| Settings       |  Performance | Compliance | Logs | Evidence        |
+----------------+----------------------------------------------------+`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
