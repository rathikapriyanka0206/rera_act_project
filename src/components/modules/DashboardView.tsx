import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Landmark,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { UserAccount } from '../../../shared/types';
import { DashboardSummary, ProjectWorkspaceData } from '../../utils/api';
import {
  ArchitecturalBlueprintVisual,
  ComplianceGaugeVisual,
  RiskIntelligenceRadar,
} from '../Visuals';

export type WorkspaceModuleId =
  | 'dashboard'
  | 'projects'
  | 'regulatory'
  | 'documents'
  | 'financial'
  | 'compliance'
  | 'risks'
  | 'reports'
  | 'properties'
  | 'assistant'
  | 'amendments'
  | 'blockchain'
  | 'profile'
  | 'privacy'
  | 'help'
  | 'admin';

export const DashboardView: React.FC<{
  user: UserAccount;
  summary: DashboardSummary | null;
  workspace: ProjectWorkspaceData | null;
  onNavigateModule: (mod: WorkspaceModuleId) => void;
}> = ({ user, summary, workspace, onNavigateModule }) => {
  const foundations = [
    {
      title: '1. Transparency',
      desc: 'Public disclosures under Section 11 & TN Rule 17, sanctioned plans, and 100 searchable demo profiles.',
      target: 'reports' as WorkspaceModuleId,
      icon: Building2,
    },
    {
      title: '2. Accountability',
      desc: 'Project lifecycle governance, TN Rule 3 checklists, OCR cross-verification, and SHA-256 audit logs.',
      target: 'documents' as WorkspaceModuleId,
      icon: FileCheck2,
    },
    {
      title: '3. Financial Discipline',
      desc: 'Section 4(2)(l)(D) 70% separate project account tracking and TN Rule 5 professional certificates.',
      target: 'financial' as WorkspaceModuleId,
      icon: Landmark,
    },
    {
      title: '4. Consumer Protection',
      desc: 'Buyer payment reconciliation, Section 18 indicative delay tools, and DPDP privacy controls.',
      target: user.role === 'buyer' ? ('properties' as WorkspaceModuleId) : ('compliance' as WorkspaceModuleId),
      icon: ShieldCheck,
    },
  ];

  const kpis = [
    { label: 'Total Projects (Platform)', value: summary?.totalProjects ?? 0, tone: 'text-[#1C2024]' },
    { label: 'Active Projects', value: summary?.activeProjects ?? 0, tone: 'text-[#1C2024]' },
    { label: 'Requirements Completed', value: summary?.completedChecks ?? 0, tone: 'text-[#1B663E]' },
    { label: 'Requirements Pending', value: summary?.pendingChecks ?? 0, tone: 'text-[#9A6300]' },
    { label: 'Overdue Activities', value: summary?.overdueChecks ?? 0, tone: 'text-[#8E2800]' },
    { label: 'Docs Requiring Review', value: summary?.docsRequiringReview ?? 0, tone: 'text-[#9A6300]' },
    { label: 'Active Risk Alerts', value: summary?.activeRiskAlerts ?? 0, tone: 'text-[#8E2800]' },
    {
      label: 'Verified Financial Accounts',
      value: `${summary?.verifiedFinancialAccounts ?? 0}/${summary?.totalFinancialAccounts ?? 0}`,
      tone: 'text-[#1B663E]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#646A72]">
            Role Workspace: <span className="font-semibold text-[#1C2024]">{user.role}</span> · Academic Prototype
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2024]">
            Regulatory Compliance & Financial Monitoring Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateModule('properties')}
            className="border border-[#1C2024] bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:bg-[#FAF8F5] transition-colors"
          >
            Search 100 Demo Properties
          </button>
          {user.role !== 'buyer' && (
            <button
              type="button"
              onClick={() => onNavigateModule('projects')}
              className="bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00] transition-colors"
            >
              Manage / Create Project
            </button>
          )}
        </div>
      </div>

      {/* Four Foundations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {foundations.map((f) => (
          <button
            key={f.title}
            type="button"
            onClick={() => onNavigateModule(f.target)}
            className="group flex flex-col justify-between border border-[#DCD8D0] bg-[#FFFFFF] p-5 text-left transition-colors hover:border-[#1C2024]"
          >
            <div className="space-y-2">
              <f.icon className="h-5 w-5 text-[#8E2800]" />
              <div className="font-display text-lg font-bold text-[#1C2024]">{f.title}</div>
              <p className="text-xs text-[#646A72] leading-relaxed">{f.desc}</p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] group-hover:text-[#8E2800]">
              Open Module <ArrowRight className="h-3 w-3" />
            </div>
          </button>
        ))}
      </div>

      {/* Live Computed Aggregate Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#1C2024] bg-[#FFFFFF] divide-y sm:divide-y-0 divide-x divide-[#DCD8D0]">
        {kpis.map((k, idx) => (
          <div
            key={k.label}
            className={`p-4 ${idx >= 4 ? 'border-t border-[#DCD8D0]' : ''}`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A72]">{k.label}</div>
            <div className={`mt-1.5 font-display text-3xl font-bold tabular-nums ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Selected Project Live Snapshot */}
      {workspace ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD8D0] pb-3">
                <div>
                  <div className="font-mono text-[11px] font-semibold text-[#8E2800]">
                    SELECTED PROJECT · {workspace.project.id} · {workspace.project.category}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#1C2024]">{workspace.project.projectName}</h2>
                  <div className="text-xs text-[#646A72]">
                    {workspace.project.promoterName} · {workspace.project.locality}, {workspace.project.district}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateModule('regulatory')}
                  className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FAF8F5] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800]"
                >
                  <Scale className="h-3.5 w-3.5 text-[#8E2800]" /> Inspect Applicable Rules
                </button>
              </div>
              <ArchitecturalBlueprintVisual project={workspace.project} />
              <ComplianceGaugeVisual checks={workspace.complianceChecks} />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="border border-[#1C2024] bg-[#FFFFFF] p-5">
              <div className="flex items-center justify-between mb-3 border-b border-[#DCD8D0] pb-2">
                <h3 className="font-display text-lg font-bold text-[#1C2024]">Selected Project Risk Radar</h3>
                <button
                  type="button"
                  onClick={() => onNavigateModule('risks')}
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8E2800] hover:underline"
                >
                  Open Risk Centre
                </button>
              </div>
              <RiskIntelligenceRadar
                risks={workspace.riskAlerts}
                compact
                onSelectRisk={() => onNavigateModule('risks')}
              />
            </div>

            <div className="border border-[#DCD8D0] bg-[#FFFFFF] p-5 space-y-3">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024]">
                Recent Platform Activity
              </div>
              <div className="space-y-2.5 max-h-48 overflow-y-auto text-xs">
                {(summary?.recentAuditLogs || []).slice(0, 6).map((log) => (
                  <div key={log.id} className="border-b border-[#DCD8D0] pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-[#1C2024]">
                      <span className="font-mono text-[11px] font-semibold">{log.action}</span>
                      <span className="font-mono text-[10px] text-[#646A72]">{log.timestamp.slice(0, 10)}</span>
                    </div>
                    <div className="text-[11px] text-[#646A72] truncate">{log.details}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-8 text-center space-y-3">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#9A6300]" />
          <div className="font-display text-xl font-bold text-[#1C2024]">No Project Selected</div>
          <p className="text-xs text-[#646A72]">
            Select one of the 100 demo projects or create a new project to populate compliance, document, financial, and risk modules.
          </p>
          <button
            type="button"
            onClick={() => onNavigateModule('properties')}
            className="bg-[#8E2800] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white"
          >
            Browse Properties
          </button>
        </div>
      )}

      {user.role === 'buyer' && (
        <div className="flex items-center gap-2 border border-[#1B663E] bg-[#1B663E]/10 px-4 py-2.5 text-xs text-[#1B663E] font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Buyer / Allottee View Active: Promoter edit controls and internal separate-account statements are restricted server-side.
        </div>
      )}
    </div>
  );
};
