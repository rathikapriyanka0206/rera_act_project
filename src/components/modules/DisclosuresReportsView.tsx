import React, { useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { ProjectWorkspaceData } from '../../utils/api';

const REPORT_DISCLAIMER =
  'RERA TRACK — Platform-generated academic prototype report. Not an official TNRERA certificate, registration, approval, legal opinion or compliance determination.';

export const DisclosuresReportsView: React.FC<{
  workspace: ProjectWorkspaceData;
}> = ({ workspace }) => {
  const { project, documents, financialAccount, complianceChecks, riskAlerts, disclosures } = workspace;
  const [reportType, setReportType] = useState<'Compliance' | 'Financial' | 'Risk'>('Compliance');
  const generatedTimestamp = new Date().toISOString();

  const handleExportCsv = () => {
    const rows = [
      ['RERA TRACK Academic Prototype Report', REPORT_DISCLAIMER],
      ['Generated At', generatedTimestamp],
      ['Project ID', project.id],
      ['Project Name', project.projectName],
      ['Promoter', project.companyName],
      ['Stage', project.stage],
      ['Exemption Evaluation (DEMO)', project.exemption.status],
      [],
      ['COMPLIANCE CHECKS'],
      ['Provision', 'Requirement', 'Status', 'Last Checked', 'Evidence'],
      ...complianceChecks.map((c) => [
        c.provision,
        c.requirement,
        c.status,
        c.lastCheckedDate,
        c.evidenceSummary.replace(/,/g, ';'),
      ]),
      [],
      ['DOCUMENTS'],
      ['Document', 'Category', 'Legal Ref', 'Outcome', 'SHA-256 Hash'],
      ...documents.map((d) => [d.title, d.domainCategory, d.legalReference, d.verificationOutcome, d.hash]),
      [],
      ['RISK ALERTS'],
      ['Title', 'Provision', 'Score', 'Severity', 'Status'],
      ...riskAlerts.map((r) => [r.title, r.provision, String(r.score), r.severity, r.status]),
    ];

    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.id}_${reportType}_Report_DEMO.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 7 · Central Act Section 11 (Promoter Duties) vs TN Rule 17 (Authority Publication)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Regulatory Disclosures & Reports — {project.projectName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#1B663E]" /> Export CSV Spreadsheet
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-[#8E2800] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF Report
          </button>
        </div>
      </div>

      {/* Distinction Card: Sec 11 vs Rule 17 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="border border-[#1C2024] bg-[#FFFFFF] p-4 space-y-1.5">
          <div className="font-mono font-semibold text-[#8E2800]">Central Act Section 11 — Promoter Duties</div>
          <p className="text-[#646A72] leading-relaxed">
            Requires the promoter to create a webpage and maintain quarterly updates on inventory booked, approvals obtained, and construction progress.
          </p>
        </div>
        <div className="border border-[#1C2024] bg-[#FFFFFF] p-4 space-y-1.5">
          <div className="font-mono font-semibold text-[#9A6300]">TN Rule 17 — Authority Website Publication</div>
          <p className="text-[#646A72] leading-relaxed">
            Specifies the public information published by TNRERA on the Authority’s official website for registered projects, distinct from internal promoter filings.
          </p>
        </div>
      </div>

      {/* Quarterly Disclosure Tracker */}
      <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
        <div className="border-b border-[#DCD8D0] bg-[#FAF8F5] px-4 py-3 font-display text-lg font-bold text-[#1C2024]">
          Quarterly Information & Disclosure Tracker
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
              <tr>
                <th className="px-4 py-2.5">Quarter</th>
                <th className="px-4 py-2.5">Booked / Total Units</th>
                <th className="px-4 py-2.5">Construction %</th>
                <th className="px-4 py-2.5">Sec 11 Status</th>
                <th className="px-4 py-2.5">Rule 17 Reference (DEMO)</th>
                <th className="px-4 py-2.5">Approval Modifications</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD8D0]">
              {disclosures.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#1C2024]">{d.quarter}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-[#1C2024]">
                    {d.bookedUnits} / {d.totalUnits}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-[#1C2024]">{d.constructionPercent}%</td>
                  <td className="px-4 py-2.5 text-[#1B663E] font-semibold">{d.section11Status}</td>
                  <td className="px-4 py-2.5 font-mono text-[#646A72]">{d.rule17PublicationRef}</td>
                  <td className="px-4 py-2.5 text-[#646A72]">{d.approvalModifications}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Generator Preview */}
      <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD8D0] pb-4">
          <div className="flex gap-2 text-xs">
            {(['Compliance', 'Financial', 'Risk'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setReportType(t)}
                className={`px-3 py-1.5 font-mono text-[11px] font-semibold ${
                  reportType === t
                    ? 'bg-[#1C2024] text-white'
                    : 'border border-[#DCD8D0] bg-[#FAF8F5] text-[#646A72] hover:border-[#1C2024]'
                }`}
              >
                {t} Report Preview
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#8E2800] hover:underline"
          >
            <Download className="h-3.5 w-3.5" /> Download Full Dataset CSV
          </button>
        </div>

        {/* Printable Academic Report Sheet */}
        <div className="space-y-4 text-xs">
          <div className="border border-[#9A6300] bg-[#9A6300]/10 p-3 text-[#9A6300] font-semibold">
            {REPORT_DISCLAIMER}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border border-[#DCD8D0] bg-[#FAF8F5] p-3">
            <div>
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Project</div>
              <div className="font-semibold text-[#1C2024]">{project.projectName}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Promoter</div>
              <div className="font-semibold text-[#1C2024]">{project.companyName}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Exemption Evaluation (DEMO)</div>
              <div className="font-semibold text-[#1C2024]">{project.exemption.status}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Report Timestamp</div>
              <div className="font-mono text-[#1C2024]">{generatedTimestamp.slice(0, 19)}Z</div>
            </div>
          </div>

          {reportType === 'Compliance' && (
            <div className="space-y-2">
              <div className="font-semibold text-[#1C2024]">
                Checklist & OCR Verification Summary ({documents.length} documents)
              </div>
              {complianceChecks.map((c) => (
                <div key={c.id} className="flex justify-between gap-4 border-b border-[#DCD8D0] py-1.5">
                  <span className="text-[#1C2024]">{c.provision} — {c.requirement}</span>
                  <span className="font-mono font-semibold text-[#1C2024]">{c.status}</span>
                </div>
              ))}
            </div>
          )}

          {reportType === 'Financial' && financialAccount && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#DCD8D0] pt-3">
              <div>
                <div className="font-mono text-[10px] uppercase text-[#646A72]">70% Pool (Sec 4(2)(l)(D))</div>
                <div className="font-mono font-bold text-[#1C2024]">
                  ₹{financialAccount.seventyPercentAllocatedInr.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-[#646A72]">Withdrawn</div>
                <div className="font-mono font-bold text-[#1C2024]">
                  ₹{financialAccount.withdrawnAmountInr.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-[#646A72]">Certified Expenditure</div>
                <div className="font-mono font-bold text-[#1B663E]">
                  ₹{financialAccount.certifiedExpenditureInr.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-[#646A72]">Rule 5 Certs</div>
                <div className="font-mono text-[#1C2024]">
                  E:{financialAccount.engineerCertStatus} · A:{financialAccount.architectCertStatus} · CA:{financialAccount.caCertStatus}
                </div>
              </div>
            </div>
          )}

          {reportType === 'Risk' && (
            <div className="space-y-2">
              <div className="font-semibold text-[#1C2024]">Project Risk Signals ({riskAlerts.length})</div>
              {riskAlerts.length === 0 ? (
                <div className="text-[#1B663E] font-medium">No active risk alerts recorded.</div>
              ) : (
                riskAlerts.map((r) => (
                  <div key={r.id} className="flex justify-between gap-4 border-b border-[#DCD8D0] py-1.5">
                    <span className="text-[#1C2024]">{r.title} ({r.provision})</span>
                    <span className="font-mono font-semibold text-[#8E2800]">
                      {r.severity} ({r.score}) · {r.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
