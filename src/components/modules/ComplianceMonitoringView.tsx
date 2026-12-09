import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  ComplianceCheckRecord,
  ComplianceStatusType,
  ProjectRecord,
  UserAccount,
} from '../../../shared/types';
import { api } from '../../utils/api';
import { ComplianceGaugeVisual } from '../Visuals';

export const ComplianceMonitoringView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  checks: ComplianceCheckRecord[];
  onRefreshWorkspace: () => void;
  onNextModule: () => void;
}> = ({ user, project, checks, onRefreshWorkspace, onNextModule }) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ComplianceStatusType>('All');
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered =
    statusFilter === 'All' ? checks : checks.filter((c) => c.status === statusFilter);

  const handleReverify = async () => {
    setRunning(true);
    setNotice(null);
    try {
      await api.reverifyCompliance(project.id);
      onRefreshWorkspace();
      setNotice('Compliance statuses recalculated from stored documents, dates, and financial evidence.');
    } finally {
      setRunning(false);
    }
  };

  const statusTone = (s: ComplianceStatusType) => {
    if (s === 'Completed') return 'text-[#1B663E]';
    if (s === 'Overdue') return 'text-[#8E2800]';
    if (s === 'Requires Review') return 'text-[#9A6300]';
    return 'text-[#646A72]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 5 · Computed Live from Stored Project Evidence & Dates
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Compliance Monitoring — {project.projectName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role !== 'buyer' && (
            <button
              type="button"
              disabled={running}
              onClick={handleReverify}
              className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${running ? 'animate-spin' : ''}`} />
              Reverify Compliance
            </button>
          )}
          <button
            type="button"
            onClick={onNextModule}
            className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            Next: Risk Radar & Actions <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs font-medium text-[#1B663E]">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <ComplianceGaugeVisual checks={checks} />

      <div className="flex flex-wrap gap-1.5 text-xs">
        {(['All', 'Completed', 'Pending', 'Overdue', 'Requires Review'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 font-mono text-[11px] whitespace-nowrap ${
              statusFilter === s
                ? 'bg-[#1C2024] text-white font-semibold'
                : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
              <tr>
                <th className="px-4 py-2.5">Provision & Source</th>
                <th className="px-4 py-2.5">Requirement</th>
                <th className="px-4 py-2.5">Stored Evidence</th>
                <th className="px-4 py-2.5">Responsible</th>
                <th className="px-4 py-2.5">Last Checked</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD8D0]">
              {filtered.map((chk) => (
                <tr key={chk.id}>
                  <td className="px-4 py-3 font-mono">
                    <div className="font-semibold text-[#1C2024]">{chk.provision}</div>
                    <div className="text-[10px] text-[#646A72]">{chk.legalSource}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#1C2024]">{chk.requirement}</td>
                  <td className="px-4 py-3 text-[#646A72]">
                    <div>{chk.evidenceSummary}</div>
                    {chk.correctiveAction && (
                      <div className="mt-1 text-[11px] font-medium text-[#9A6300]">Action: {chk.correctiveAction}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#646A72]">{chk.responsibleRole}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#646A72]">{chk.lastCheckedDate}</td>
                  <td className={`px-4 py-3 font-semibold ${statusTone(chk.status)}`}>{chk.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
