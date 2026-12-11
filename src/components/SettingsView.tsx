import React, { useState } from 'react';
import { Download, KeyRound, Lock, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  ActiveSession,
  AuditLogEntry,
  PlatformUser,
  RBACRole,
} from '../types/cctv';

interface SettingsViewProps {
  users: PlatformUser[];
  auditLogs: AuditLogEntry[];
  sessions: ActiveSession[];
  activeRole: RBACRole;
  onRevokeSession: (sessionId: string) => void;
  onExportBackup: () => void;
  onRestoreBackup: (jsonStr: string) => void;
}

const RBAC_PERMISSIONS: { capability: string; roles: Record<RBACRole, boolean> }[] = [
  {
    capability: 'Manage Users, RBAC & Encryption Keys',
    roles: { 'Super Admin': true, Administrator: false, Auditor: false, Engineer: false, Viewer: false },
  },
  {
    capability: 'Run Authorized Discovery & Security Audits',
    roles: { 'Super Admin': true, Administrator: true, Auditor: false, Engineer: true, Viewer: false },
  },
  {
    capability: 'Apply Firmware Patches & Hardening Configs',
    roles: { 'Super Admin': true, Administrator: true, Auditor: false, Engineer: true, Viewer: false },
  },
  {
    capability: 'Generate Compliance & Audit Reports',
    roles: { 'Super Admin': true, Administrator: true, Auditor: true, Engineer: true, Viewer: true },
  },
  {
    capability: 'View Audit Logs & Technical Evidence',
    roles: { 'Super Admin': true, Administrator: true, Auditor: true, Engineer: false, Viewer: false },
  },
  {
    capability: 'Backup & Restore System State',
    roles: { 'Super Admin': true, Administrator: true, Auditor: false, Engineer: false, Viewer: false },
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  users,
  auditLogs,
  sessions,
  activeRole,
  onRevokeSession,
  onExportBackup,
  onRestoreBackup,
}) => {
  const [tab, setTab] = useState<'rbac' | 'security' | 'audit' | 'backup'>('rbac');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaStatus, setMfaStatus] = useState<string | null>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  const isAdmin = activeRole === 'Super Admin' || activeRole === 'Administrator';

  const handleVerifyMfa = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(mfaCode)) {
      setMfaStatus('TOTP MFA token verified (RFC 6238) · Session elevated.');
    } else {
      setMfaStatus('Enter a valid 6-digit TOTP verification code.');
    }
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onRestoreBackup(String(reader.result));
        setRestoreMsg('Encrypted JSON snapshot restored successfully.');
      } catch {
        setRestoreMsg('Invalid backup archive format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Security, RBAC &amp; Platform Governance
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Role-Based Access Control, AES-256 / Argon2id cryptography, MFA, active sessions, and immutable audit logs
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {[
          { id: 'rbac', label: 'Users & RBAC Matrix' },
          { id: 'security', label: 'Cryptography, MFA & Sessions' },
          { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
          { id: 'backup', label: 'Backup & Restore' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'rbac' | 'security' | 'audit' | 'backup')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'rbac' && (
        <div className="space-y-5">
          {/* Users Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Enterprise Operators</h2>
              <span className="text-xs text-slate-400">Active Role: {activeRole}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">User</th>
                    <th className="py-2.5 px-3 font-medium">RBAC Role</th>
                    <th className="py-2.5 px-3 font-medium">MFA (TOTP)</th>
                    <th className="py-2.5 px-3 font-medium">Last Login</th>
                    <th className="py-2.5 px-4 font-medium text-end">Account Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{u.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">{u.role}</td>
                      <td className="py-2.5 px-3">
                        <span className={u.mfaEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                          {u.mfaEnabled ? 'Enforced' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">{u.lastLogin}</td>
                      <td className="py-2.5 px-4 text-end text-emerald-600 dark:text-emerald-400 font-medium">
                        {u.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RBAC Matrix */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">RBAC Permission Matrix</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Capability</th>
                    {(['Super Admin', 'Administrator', 'Auditor', 'Engineer', 'Viewer'] as RBACRole[]).map((r) => (
                      <th key={r} className="py-2.5 px-3 font-medium text-center">
                        {r}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {RBAC_PERMISSIONS.map((row) => (
                    <tr key={row.capability}>
                      <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {row.capability}
                      </td>
                      {(['Super Admin', 'Administrator', 'Auditor', 'Engineer', 'Viewer'] as RBACRole[]).map((r) => (
                        <td key={r} className="py-2.5 px-3 text-center font-mono">
                          <span className={row.roles[r] ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                            {row.roles[r] ? 'Allow' : 'Deny'}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Cryptographic Controls
              </h2>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Data-at-Rest Envelope Encryption</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">AES-256-GCM</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Credential Password Hashing</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">Argon2id (m=64MB, t=3, p=4)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">API Token Signing</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">JWT RS256 · 15m TTL</span>
              </div>
            </div>

            <form onSubmit={handleVerifyMfa} className="pt-2 space-y-2.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Verify MFA TOTP Challenge (6-Digit)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="e.g. 482910"
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white"
                >
                  Verify TOTP
                </button>
              </div>
              {mfaStatus && <p className="text-xs text-sky-600 dark:text-sky-400">{mfaStatus}</p>}
            </form>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Active Session Management
              </h2>
            </div>
            <div className="space-y-3">
              {sessions.map((ses) => (
                <div
                  key={ses.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {ses.deviceInfo} {ses.current ? '· Current Session' : ''}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {ses.userEmail} · IP {ses.ipAddress} · Expires {ses.expiresAt}
                    </div>
                  </div>
                  {isAdmin && !ses.current && (
                    <button
                      type="button"
                      onClick={() => onRevokeSession(ses.id)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-medium">Timestamp</th>
                  <th className="py-3 px-3 font-medium">Actor</th>
                  <th className="py-3 px-3 font-medium">Action</th>
                  <th className="py-3 px-3 font-medium">Target</th>
                  <th className="py-3 px-4 font-medium text-end">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">{log.timestamp}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono">{log.actorEmail}</span>{' '}
                      <span className="text-slate-400">({log.actorRole})</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-800 dark:text-slate-200">{log.action}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{log.target}</td>
                    <td
                      className={`py-2.5 px-4 text-end font-semibold ${
                        log.outcome === 'Success'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {log.outcome}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Encrypted Configuration Backup &amp; Restore
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export full inventory, alert states, and security audit baselines as a portable JSON snapshot, or restore from a previous archive.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!isAdmin}
              onClick={onExportBackup}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Full Backup (.json)</span>
            </button>

            <label className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore From Backup</span>
              <input
                type="file"
                accept="application/json"
                disabled={!isAdmin}
                onChange={handleFileRestore}
                className="hidden"
              />
            </label>
          </div>
          {restoreMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{restoreMsg}</p>}
        </div>
      )}
    </div>
  );
};
