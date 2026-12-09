import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert, Upload } from 'lucide-react';
import { ProjectRecord, RiskAlertRecord, RiskSeverity, UserAccount } from '../../../shared/types';
import { api } from '../../utils/api';
import { RiskIntelligenceRadar } from '../Visuals';

export const RiskAlertsView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  risks: RiskAlertRecord[];
  onRefreshWorkspace: () => void;
  onGoToUploadCorrection: () => void;
  onNextModule: () => void;
}> = ({
  user,
  project,
  risks,
  onRefreshWorkspace,
  onGoToUploadCorrection,
  onNextModule,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'All' | RiskSeverity>('All');
  const [selectedRisk, setSelectedRisk] = useState<RiskAlertRecord | null>(risks[0] || null);
  const [actionPlan, setActionPlan] = useState(risks[0]?.correctiveActionPlan || '');
  const [assignedTo, setAssignedTo] = useState(risks[0]?.assignedTo || project.promoterName);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  React.useEffect(() => {
    const first = risks[0] || null;
    setSelectedRisk(first);
    setActionPlan(first?.correctiveActionPlan || '');
    setAssignedTo(first?.assignedTo || project.promoterName);
    setNotice(null);
  }, [project.id, risks.length]);

  const filteredRisks = useMemo(() => {
    if (severityFilter === 'All') return risks;
    return risks.filter((r) => r.severity === severityFilter);
  }, [risks, severityFilter]);

  const handleSelectRisk = (r: RiskAlertRecord) => {
    setSelectedRisk(r);
    setActionPlan(r.correctiveActionPlan);
    setAssignedTo(r.assignedTo);
    setNotice(null);
  };

  const handleUpdateRisk = async (newStatus: RiskAlertRecord['status']) => {
    if (!selectedRisk || user.role === 'buyer') return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.updateRiskAlert(selectedRisk.id, {
        status: newStatus,
        assignedTo,
        correctiveActionPlan: actionPlan,
      });
      setSelectedRisk(res.riskAlert);
      onRefreshWorkspace();
      setNotice(`Risk alert ${res.riskAlert.id} updated to "${res.riskAlert.status}".`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 6 · Risk Score = Likelihood × Impact (1–25) · RERA TRACK Internal Prototype Risk Categories — Not Official TNRERA Ratings
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Risk Intelligence Radar & Corrective Actions — {project.projectName}
          </h1>
        </div>
        <button
          type="button"
          onClick={onNextModule}
          className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
        >
          Next: Disclosures & Reports <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Category & Severity Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 font-mono text-[11px] whitespace-nowrap ${
                severityFilter === sev
                  ? 'bg-[#1C2024] text-white font-semibold'
                  : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="font-mono text-[11px] text-[#646A72]">
          1–4 Low · 5–9 Medium · 10–16 High · 17–25 Critical
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Radar */}
        <div className="lg:col-span-5 border-2 border-[#1C2024] bg-[#FFFFFF] p-6 flex flex-col items-center justify-center">
          <RiskIntelligenceRadar
            risks={filteredRisks}
            selectedRiskId={selectedRisk?.id}
            onSelectRisk={handleSelectRisk}
          />
        </div>

        {/* Risk Queue & Detail Corrective Action Centre */}
        <div className="lg:col-span-7 space-y-4">
          {filteredRisks.length === 0 ? (
            <div className="border-2 border-[#1B663E] bg-[#FFFFFF] p-8 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#1B663E]" />
              <div className="font-display text-xl font-bold text-[#1C2024]">No Active Risk Signals</div>
              <p className="text-xs text-[#646A72]">
                All configured compliance, document cross-verification, and financial evidence checks for this filter are clear.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {filteredRisks.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRisk(r)}
                    className={`w-full border p-3.5 text-left transition-colors ${
                      selectedRisk?.id === r.id
                        ? 'border-2 border-[#1C2024] bg-[#FFFFFF]'
                        : 'border-[#DCD8D0] bg-[#FAF8F5] hover:border-[#1C2024]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1C2024] flex items-center gap-1.5">
                        <ShieldAlert
                          className={`h-3.5 w-3.5 ${
                            r.severity === 'Critical' || r.severity === 'High'
                              ? 'text-[#8E2800]'
                              : r.severity === 'Medium'
                              ? 'text-[#9A6300]'
                              : 'text-[#1B663E]'
                          }`}
                        />
                        {r.title}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#8E2800] shrink-0">
                        {r.likelihood}×{r.impact} = {r.score} ({r.severity})
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#646A72]">
                      {r.category} · {r.provision} · Status: <span className="font-semibold text-[#1C2024]">{r.status}</span>
                    </div>
                  </button>
                ))}
              </div>

              {selectedRisk && (
                <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD8D0] pb-3">
                    <div>
                      <div className="font-mono font-semibold text-[#8E2800]">{selectedRisk.provision}</div>
                      <h3 className="font-display text-lg font-bold text-[#1C2024]">{selectedRisk.title}</h3>
                    </div>
                    <span className="font-mono font-semibold text-[#1C2024]">Status: {selectedRisk.status}</span>
                  </div>

                  {notice && <div className="font-medium text-[#1B663E]">{notice}</div>}

                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#646A72]">Detected Evidence</div>
                    <div className="mt-1 border border-[#DCD8D0] bg-[#FAF8F5] p-2.5 text-[#1C2024]">{selectedRisk.evidence}</div>
                  </div>

                  {user.role !== 'buyer' ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Assign Corrective Action To</label>
                          <input
                            value={assignedTo}
                            onChange={(e) => setAssignedTo(e.target.value)}
                            className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Corrective Upload</label>
                          <button
                            type="button"
                            onClick={onGoToUploadCorrection}
                            className="w-full inline-flex items-center justify-center gap-1.5 border border-[#1C2024] bg-[#FAF8F5] px-3 py-2 font-medium text-[#1C2024] hover:border-[#8E2800]"
                          >
                            <Upload className="h-3.5 w-3.5 text-[#8E2800]" /> Upload Corrected Evidence
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Corrective Action Plan</label>
                        <textarea
                          rows={2}
                          value={actionPlan}
                          onChange={(e) => setActionPlan(e.target.value)}
                          className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleUpdateRisk('Action Assigned')}
                          className="border border-[#1C2024] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#9A6300]"
                        >
                          Assign Builder Action
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleUpdateRisk('Resolved')}
                          className="bg-[#1B663E] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:opacity-90"
                        >
                          Mark Resolved & Recalculate
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[#646A72]">
                      Assigned Corrective Plan: <span className="font-medium text-[#1C2024]">{selectedRisk.correctiveActionPlan}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
