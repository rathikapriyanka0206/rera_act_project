import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, Plus, Scale } from 'lucide-react';
import {
  getApplicableProvisionsForProject,
  REGULATORY_PROVISIONS,
} from '../../../shared/legalFramework';
import { AmendmentSimulation, ProjectRecord, UserAccount } from '../../../shared/types';
import { api } from '../../utils/api';
import { RegulatoryNetworkVisual } from '../Visuals';

export const RegulatoryIntelligenceView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  amendments: AmendmentSimulation[];
  onRefreshAmendments: () => void;
  onGoToDocuments: () => void;
}> = ({ user, project, amendments, onRefreshAmendments, onGoToDocuments }) => {
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Central Act' | 'TN Rules'>('All');
  const [scopeMode, setScopeMode] = useState<'project' | 'library' | 'exemption' | 'simulator'>('project');
  const [includeAgentRules, setIncludeAgentRules] = useState(false);
  const [selectedProvId, setSelectedProvId] = useState<string>('act-sec-4');

  // Simulator form (Admin)
  const [simForm, setSimForm] = useState({
    title: '',
    hypotheticalChange: '',
    affectedRules: 'TN Rule 3, Central Act Section 11',
    affectedDocuments: 'Structural Stability Certificate, Quarterly Progress Report',
    complianceImpact: '',
  });
  const [simNotice, setSimNotice] = useState<string | null>(null);

  const visibleProvisions = useMemo(() => {
    const base =
      scopeMode === 'project'
        ? getApplicableProvisionsForProject(project, includeAgentRules)
        : REGULATORY_PROVISIONS.filter((p) => includeAgentRules || !p.agentOnly);

    if (sourceFilter === 'All') return base;
    return base.filter((p) => p.source === sourceFilter);
  }, [project, scopeMode, sourceFilter, includeAgentRules]);

  const activeProvision =
    visibleProvisions.find((p) => p.id === selectedProvId) ||
    visibleProvisions[0] ||
    REGULATORY_PROVISIONS[0];

  const handleCreateSim = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createAmendment({
      title: simForm.title,
      hypotheticalChange: simForm.hypotheticalChange,
      affectedRules: simForm.affectedRules.split(',').map((s) => s.trim()),
      affectedDocuments: simForm.affectedDocuments.split(',').map((s) => s.trim()),
      affectedProjectCategories: ['Apartment', 'Villa', 'Commercial Property'],
      complianceImpact: simForm.complianceImpact,
      suggestedWorkflowChanges: ['Update Document Checklist mapping', 'Notify affected project workspaces'],
    });
    setSimNotice('Hypothetical amendment simulation added (DEMO ONLY).');
    setSimForm({
      title: '',
      hypotheticalChange: '',
      affectedRules: 'TN Rule 3, Central Act Section 11',
      affectedDocuments: 'Structural Stability Certificate',
      complianceImpact: '',
    });
    onRefreshAmendments();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 2 · Real Estate (Regulation & Development) Act, 2016 + TN Rules, 2017
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Regulatory Intelligence — {project.projectName}
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToDocuments}
          className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
        >
          Open Document Checklist <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <RegulatoryNetworkVisual project={project} />

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD8D0] pb-3">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'project' as const, label: `Project-Specific Rules (${project.stage})` },
            { id: 'library' as const, label: 'Full Central Act & TN Rules Explorer' },
            { id: 'exemption' as const, label: 'Section 3(2)(a) Exemption Analysis' },
            { id: 'simulator' as const, label: 'Amendment Impact Simulator (DEMO)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setScopeMode(t.id)}
              className={`px-3 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap ${
                scopeMode === t.id
                  ? 'bg-[#1C2024] text-white font-semibold'
                  : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(scopeMode === 'project' || scopeMode === 'library') && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="inline-flex border border-[#DCD8D0] bg-[#FAF8F5] p-0.5">
              {(['All', 'Central Act', 'TN Rules'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSourceFilter(s)}
                  className={`px-2.5 py-1 font-mono text-[11px] ${
                    sourceFilter === s ? 'bg-[#FFFFFF] text-[#1C2024] font-semibold border border-[#DCD8D0]' : 'text-[#646A72]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-[#646A72] cursor-pointer">
              <input
                type="checkbox"
                checked={includeAgentRules}
                onChange={(e) => setIncludeAgentRules(e.target.checked)}
                className="accent-[#8E2800]"
              />
              Enable Agent Rules (TN Rules 11–16)
            </label>
          </div>
        )}
      </div>

      {(scopeMode === 'project' || scopeMode === 'library') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {visibleProvisions.map((prov) => (
              <button
                key={prov.id}
                type="button"
                onClick={() => setSelectedProvId(prov.id)}
                className={`w-full border p-3.5 text-left transition-colors ${
                  activeProvision.id === prov.id
                    ? 'border-2 border-[#1C2024] bg-[#FFFFFF]'
                    : 'border-[#DCD8D0] bg-[#FAF8F5] hover:border-[#1C2024]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-mono font-semibold ${
                      prov.source === 'Central Act' ? 'text-[#8E2800]' : 'text-[#9A6300]'
                    }`}
                  >
                    {prov.source} · {prov.provisionNumber}
                  </span>
                  <span className="text-[#646A72]">{prov.responsibleRole}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#1C2024]">{prov.legalTitle}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD8D0] pb-3">
              <div>
                <div className="font-mono text-xs font-semibold text-[#8E2800]">
                  {activeProvision.source} · {activeProvision.provisionNumber}
                </div>
                <h2 className="mt-0.5 font-display text-2xl font-bold text-[#1C2024]">
                  {activeProvision.legalTitle}
                </h2>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#1B663E]">{activeProvision.verifiedStatus}</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A72]">Plain-Language Explanation</div>
              <p className="leading-relaxed text-[#1C2024]/85">{activeProvision.plainExplanation}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="font-mono text-[10px] uppercase text-[#646A72]">Responsible Role</div>
                <div className="mt-1 font-semibold text-[#1C2024]">{activeProvision.responsibleRole}</div>
              </div>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="font-mono text-[10px] uppercase text-[#646A72]">Effective Version</div>
                <div className="mt-1 font-mono text-[#1C2024]">{activeProvision.effectiveVersion}</div>
              </div>
            </div>

            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5 text-xs space-y-1">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Applicability Condition</div>
              <div className="text-[#1C2024]">{activeProvision.applicabilityCondition}</div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[#1C2024]">
                Required Evidence Mapping ({activeProvision.checklistGroup})
              </div>
              <div className="space-y-1.5">
                {activeProvision.requiredEvidence.map((ev) => (
                  <div
                    key={ev}
                    className="flex items-center justify-between border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2"
                  >
                    <span className="inline-flex items-center gap-2 text-[#1C2024]">
                      <CheckSquare className="h-3.5 w-3.5 text-[#1B663E]" /> {ev}
                    </span>
                    <button
                      type="button"
                      onClick={onGoToDocuments}
                      className="font-mono text-[11px] font-semibold text-[#8E2800] hover:underline"
                    >
                      Verify in Documents
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {scopeMode === 'exemption' && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-[#DCD8D0] pb-3">
            <div className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2024]">
              <Scale className="h-5 w-5 text-[#8E2800]" />
              Project Exemption Evaluation — {project.projectName}
            </div>
            <span className="font-mono font-semibold text-[#9A6300]">DEMO EVALUATION</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Evaluated Outcome</div>
              <div className="mt-1 font-display text-lg font-bold text-[#1C2024]">{project.exemption.status}</div>
            </div>
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Land Extent vs 500 sq. m. Threshold</div>
              <div className="mt-1 font-mono text-base font-bold text-[#1C2024]">
                {project.landExtentSqm} / 500 sq. m.
              </div>
              <div className="text-[10px] text-[#646A72]">Built-up: {project.areaSqFt} sq. ft. (not the threshold metric)</div>
            </div>
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Units vs 8-Apartment Ceiling</div>
              <div className="mt-1 font-mono text-base font-bold text-[#1C2024]">
                {project.totalUnits} / 8 units
              </div>
              <div className="text-[10px] text-[#646A72]">
                Phased Development: {project.isPhasedDevelopment ? 'Yes' : 'No'}
              </div>
            </div>
          </div>
          <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4 space-y-2">
            <div className="font-semibold text-[#1C2024]">Legal Provision & Rationale ({project.exemption.provision})</div>
            <p className="text-[#646A72] leading-relaxed">{project.exemption.reason}</p>
            <div className="pt-1 font-medium text-[#1C2024]">
              Required Supporting Evidence: {project.exemption.evidenceRequired.join(' · ')}
            </div>
          </div>
        </div>
      )}

      {scopeMode === 'simulator' && (
        <div className="space-y-5">
          <div className="border border-[#9A6300] bg-[#9A6300]/10 p-3 text-xs font-semibold text-[#9A6300]">
            DEMO — NOT AN OFFICIAL GOVERNMENT AMENDMENT. Hypothetical scenarios below are academic simulations only.
          </div>

          {user.role === 'admin' && (
            <form onSubmit={handleCreateSim} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3 text-xs">
              <div className="font-display text-lg font-bold text-[#1C2024]">
                Create Hypothetical Amendment Simulation (Admin)
              </div>
              {simNotice && <div className="font-medium text-[#1B663E]">{simNotice}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Simulation Title"
                  value={simForm.title}
                  onChange={(e) => setSimForm({ ...simForm, title: e.target.value })}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                />
                <input
                  required
                  placeholder="Affected Rules (comma-separated)"
                  value={simForm.affectedRules}
                  onChange={(e) => setSimForm({ ...simForm, affectedRules: e.target.value })}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Describe hypothetical regulatory change..."
                value={simForm.hypotheticalChange}
                onChange={(e) => setSimForm({ ...simForm, hypotheticalChange: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
              <input
                required
                placeholder="Compliance Impact & Suggested Workflow Update"
                value={simForm.complianceImpact}
                onChange={(e) => setSimForm({ ...simForm, complianceImpact: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Simulate Amendment Impact
              </button>
            </form>
          )}

          <div className="space-y-3">
            {amendments.map((sim) => (
              <div key={sim.id} className="border border-[#DCD8D0] bg-[#FFFFFF] p-5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-lg font-bold text-[#1C2024]">{sim.title}</div>
                  <span className="font-mono text-[11px] font-semibold text-[#9A6300]">
                    DEMO — NOT AN OFFICIAL GOVERNMENT AMENDMENT
                  </span>
                </div>
                <p className="text-[#646A72]">{sim.hypotheticalChange}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                    <div className="font-mono text-[10px] uppercase text-[#646A72]">Affected Rules</div>
                    <div className="mt-1 font-medium text-[#1C2024]">{sim.affectedRules.join(', ')}</div>
                  </div>
                  <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                    <div className="font-mono text-[10px] uppercase text-[#646A72]">Affected Documents</div>
                    <div className="mt-1 font-medium text-[#1C2024]">{sim.affectedDocuments.join(', ')}</div>
                  </div>
                  <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                    <div className="font-mono text-[10px] uppercase text-[#646A72]">Compliance Impact</div>
                    <div className="mt-1 text-[#1C2024]">{sim.complianceImpact}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
