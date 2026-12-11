import React, { useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { AlertType, SecurityAlert, SurveillanceDevice } from '../types/cctv';

interface AlertsViewProps {
  alerts: SecurityAlert[];
  devices: SurveillanceDevice[];
  canMutate: boolean;
  onUpdateAlertStatus: (alertId: string, status: 'Acknowledged' | 'Resolved') => void;
  onSelectDevice: (device: SurveillanceDevice) => void;
}

const ALERT_TYPES: AlertType[] = [
  'Device Offline',
  'New Device',
  'Firmware Change',
  'Configuration Change',
  'New Vulnerability Match',
];

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  devices,
  canMutate,
  onUpdateAlertStatus,
  onSelectDevice,
}) => {
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const deviceMap = Object.fromEntries(devices.map((d) => [d.id, d]));

  const filtered = alerts.filter((a) => (typeFilter === 'ALL' ? true : a.type === typeFilter));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Alert Center</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time surveillance posture monitoring for offline devices, configuration drift, and new CVE matches
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setTypeFilter('ALL')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
            typeFilter === 'ALL'
              ? 'bg-sky-600/10 border-sky-600/40 text-sky-700 dark:text-sky-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          All Alerts ({alerts.length})
        </button>
        {ALERT_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
              typeFilter === t
                ? 'bg-sky-600/10 border-sky-600/40 text-sky-700 dark:text-sky-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((alert) => {
          const targetDevice = deviceMap[alert.deviceId];
          return (
            <div
              key={alert.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Bell className="w-3.5 h-3.5 text-slate-400" />
                  <span
                    className={`font-semibold ${
                      alert.severity === 'Critical'
                        ? 'text-rose-600 dark:text-rose-400'
                        : alert.severity === 'High'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{alert.type}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {alert.timestamp.replace('T', ' ').slice(0, 19)}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{alert.title}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{alert.details}</p>
                {targetDevice && (
                  <button
                    type="button"
                    onClick={() => onSelectDevice(targetDevice)}
                    className="text-xs font-mono text-sky-600 dark:text-sky-400 hover:underline pt-1"
                  >
                    Inspect {targetDevice.name} ({targetDevice.ip})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-medium text-slate-500 me-2">{alert.status}</span>
                {canMutate && alert.status === 'Open' && (
                  <button
                    type="button"
                    onClick={() => onUpdateAlertStatus(alert.id, 'Acknowledged')}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Acknowledge</span>
                  </button>
                )}
                {canMutate && alert.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => onUpdateAlertStatus(alert.id, 'Resolved')}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Resolve</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
