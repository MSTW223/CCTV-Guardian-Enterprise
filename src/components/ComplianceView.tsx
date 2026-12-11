import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { CorrelationMatch, SurveillanceDevice } from '../types/cctv';
import { complianceControls } from '../data/seedData';

interface ComplianceViewProps {
  devices: SurveillanceDevice[];
  correlationsByDevice: Record<string, CorrelationMatch[]>;
  onSelectDevice: (device: SurveillanceDevice) => void;
}

export const ComplianceView: React.FC<ComplianceViewProps> = ({
  devices,
  correlationsByDevice,
  onSelectDevice,
}) => {
  const [selectedFramework, setSelectedFramework] = useState<string>('ALL');

  const evaluateDeviceControl = (device: SurveillanceDevice, checkKey: string) => {
    const matches = correlationsByDevice[device.id] || [];
    switch (checkKey) {
      case 'https_tls':
        return device.security.httpsEnabled && (device.security.tlsVersion === 'TLS 1.2' || device.security.tlsVersion === 'TLS 1.3');
      case 'upnp_disabled':
        return !device.security.upnpEnabled;
      case 'password_policy':
        return device.security.passwordPolicyCompliant;
      case 'no_critical_cve':
        return !matches.some((m) => m.matchStatus === 'Confirmed Match' && m.vulnerability.severity === 'Critical');
      case 'rtsp_auth':
        return device.security.rtspExposure !== 'Unauthenticated / Exposed';
      case 'p2p_disabled':
        return !device.security.p2pEnabled && !device.security.cloudServicesEnabled;
      case 'firmware_currency':
        return !device.unsupportedHardware && device.firmware === device.latestFirmware;
      case 'onvif_auth':
        return device.security.onvifAuthMode !== 'Anonymous Allowed';
      default:
        return false;
    }
  };

  const frameworks = ['ISO 27001', 'NIST CSF', 'IEC 62443', 'CIS Controls'] as const;

  const frameworkScores = frameworks.map((fw) => {
    const ctrls = complianceControls.filter((c) => c.framework === fw);
    let totalChecks = 0;
    let passedChecks = 0;
    ctrls.forEach((ctrl) => {
      devices.forEach((d) => {
        totalChecks += 1;
        if (evaluateDeviceControl(d, ctrl.checkKey)) passedChecks += 1;
      });
    });
    const pct = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 100;
    return { framework: fw, score: pct, passedChecks, totalChecks };
  });

  const visibleControls = complianceControls.filter((c) =>
    selectedFramework === 'ALL' ? true : c.framework === selectedFramework
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Compliance Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Continuous surveillance posture verification against ISO 27001, NIST CSF, IEC 62443, and CIS Controls
        </p>
      </div>

      {/* 4 Framework Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {frameworkScores.map((fw) => (
          <button
            key={fw.framework}
            type="button"
            onClick={() =>
              setSelectedFramework((prev) => (prev === fw.framework ? 'ALL' : fw.framework))
            }
            className={`text-start bg-white dark:bg-slate-900 border rounded-xl p-5 transition-colors ${
              selectedFramework === fw.framework
                ? 'border-sky-600 dark:border-sky-400'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{fw.framework}</div>
            <div className="text-3xl font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-2">
              {fw.score}%
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-3">
              <div
                className={`h-full rounded-full ${
                  fw.score >= 80 ? 'bg-emerald-500' : fw.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${fw.score}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-2">
              {fw.passedChecks} / {fw.totalChecks} device checks passed
            </div>
          </button>
        ))}
      </div>

      {/* Control Matrix */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {visibleControls.map((ctrl) => {
          const failingDevices = devices.filter((d) => !evaluateDeviceControl(d, ctrl.checkKey));
          const passRate =
            devices.length > 0
              ? Math.round(((devices.length - failingDevices.length) / devices.length) * 100)
              : 100;

          return (
            <div key={ctrl.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ctrl.framework} · {ctrl.controlCode} — {ctrl.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ctrl.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs font-semibold">
                  {failingDevices.length === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> 100% Pass
                    </span>
                  ) : (
                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> {passRate}% ({failingDevices.length} non-compliant)
                    </span>
                  )}
                </div>
              </div>

              {failingDevices.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-slate-400">Non-compliant endpoints:</span>
                  {failingDevices.map((fd) => (
                    <button
                      key={fd.id}
                      type="button"
                      onClick={() => onSelectDevice(fd)}
                      className="text-xs font-mono text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {fd.name} ({fd.ip})
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
