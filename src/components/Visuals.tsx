import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileWarning,
  ShieldAlert,
} from 'lucide-react';
import {
  ComplianceCheckRecord,
  DocumentRecord,
  FinancialAccountRecord,
  ProjectRecord,
  RiskAlertRecord,
} from '../../shared/types';
import {
  CATEGORY_ALT_LABELS,
  CATEGORY_IMAGES,
  getImageFocalClass,
} from '../utils/propertyMedia';

/* ============================================================================
 * A. RISK INTELLIGENCE RADAR (Interactive, driven by real project risk records)
 * ============================================================================ */
export const RiskIntelligenceRadar: React.FC<{
  risks: RiskAlertRecord[];
  selectedRiskId?: string;
  onSelectRisk?: (risk: RiskAlertRecord) => void;
  compact?: boolean;
}> = ({ risks, selectedRiskId, onSelectRisk, compact = false }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeRisks = risks.filter((r) => r.status !== 'Resolved');

  const size = compact ? 280 : 380;
  const center = size / 2;
  const maxRadius = size * 0.42;

  const getCoords = (risk: RiskAlertRecord) => {
    const normScore = Math.min(25, Math.max(1, risk.score));
    const ringFraction = 0.25 + ((25 - normScore) / 24) * 0.68;
    const r = maxRadius * ringFraction;
    const rad = ((risk.radarAngleDeg - 90) * Math.PI) / 180;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const severityColor = (sev: RiskAlertRecord['severity']) => {
    if (sev === 'Critical' || sev === 'High') return '#8E2800';
    if (sev === 'Medium') return '#9A6300';
    return '#1B663E';
  };

  const hoveredRisk = activeRisks.find((r) => r.id === hoveredId);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible select-none"
          aria-label="Risk Intelligence Radar"
        >
          <defs>
            <radialGradient id="radarBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="100%" stopColor="#F3EFEA" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8E2800" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#8E2800" stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle cx={center} cy={center} r={maxRadius + 10} fill="url(#radarBg)" stroke="#1C2024" strokeWidth="1.2" />

          {[0.25, 0.5, 0.75, 1].map((frac, idx) => (
            <circle
              key={idx}
              cx={center}
              cy={center}
              r={maxRadius * frac}
              fill="none"
              stroke="#DCD8D0"
              strokeWidth="1"
              strokeDasharray={idx % 2 === 1 ? '3 4' : undefined}
            />
          ))}

          {/* Crosshair axes */}
          <line x1={center - maxRadius} y1={center} x2={center + maxRadius} y2={center} stroke="#DCD8D0" strokeWidth="1" />
          <line x1={center} y1={center - maxRadius} x2={center} y2={center + maxRadius} stroke="#DCD8D0" strokeWidth="1" />

          {/* Severity ring annotations */}
          <text x={center + 6} y={center - maxRadius * 0.25 + 12} fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">
            CRIT
          </text>
          <text x={center + 6} y={center - maxRadius * 0.5 + 12} fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">
            HIGH
          </text>
          <text x={center + 6} y={center - maxRadius * 0.75 + 12} fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">
            MED
          </text>

          {/* Rotating scanning beam */}
          <g style={{ transformOrigin: `${center}px ${center}px` }} className="animate-radar-sweep">
            <path
              d={`M ${center} ${center} L ${center} ${center - maxRadius} A ${maxRadius} ${maxRadius} 0 0 1 ${
                center + maxRadius * 0.64
              } ${center - maxRadius * 0.76} Z`}
              fill="url(#sweepGrad)"
            />
            <line x1={center} y1={center} x2={center} y2={center - maxRadius} stroke="#8E2800" strokeWidth="1.4" strokeOpacity="0.75" />
          </g>

          {/* Plotted real risk signals */}
          {activeRisks.map((risk) => {
            const { x, y } = getCoords(risk);
            const col = severityColor(risk.severity);
            const isSelected = risk.id === selectedRiskId || risk.id === hoveredId;
            return (
              <g
                key={risk.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(risk.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectRisk?.(risk)}
              >
                <circle cx={x} cy={y} r={isSelected ? 14 : 10} fill={col} fillOpacity="0.16" />
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 6.5 : 5}
                  fill={col}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? 1.8 : 1}
                />
                <text
                  x={x + 9}
                  y={y + 3}
                  fill="#1C2024"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="JetBrains Mono"
                >
                  {risk.severity[0]}·{risk.score}
                </text>
              </g>
            );
          })}

          {activeRisks.length === 0 && (
            <g>
              <circle cx={center} cy={center} r={20} fill="#1B663E" fillOpacity="0.1" stroke="#1B663E" strokeWidth="1.2" />
              <text
                x={center}
                y={center + 4}
                textAnchor="middle"
                fill="#1B663E"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                CLEAR
              </text>
            </g>
          )}
        </svg>

        {hoveredRisk && (
          <div className="pointer-events-none absolute left-1/2 bottom-2 -translate-x-1/2 w-[90%] border border-[#1C2024] bg-white px-3 py-2 text-xs shadow-lg">
            <div className="flex items-center justify-between gap-2 text-[#1C2024] font-medium">
              <span className="truncate">{hoveredRisk.title}</span>
              <span className="font-mono tabular-nums text-[#8E2800] shrink-0">
                Score {hoveredRisk.score} ({hoveredRisk.severity})
              </span>
            </div>
            <div className="mt-0.5 text-[#646A72] truncate">
              {hoveredRisk.provision} · {hoveredRisk.status}
            </div>
          </div>
        )}
      </div>

      {activeRisks.length === 0 ? (
        <div className="mt-3 text-center text-xs text-[#1B663E] font-medium">
          No active risk signals
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[#646A72]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#8E2800]" />
            Critical / High ({activeRisks.filter((r) => r.severity === 'Critical' || r.severity === 'High').length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileWarning className="h-3.5 w-3.5 text-[#9A6300]" />
            Medium ({activeRisks.filter((r) => r.severity === 'Medium').length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1B663E]" />
            Low ({activeRisks.filter((r) => r.severity === 'Low').length})
          </span>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * B. PROJECT MANAGEMENT ARCHITECTURAL BLUEPRINT VISUAL
 * ============================================================================ */
export const ArchitecturalBlueprintVisual: React.FC<{ project: ProjectRecord }> = ({ project }) => {
  const floors = Math.max(1, Math.min(10, project.floors || 1));
  const cols = Math.max(2, Math.min(6, project.blocks * 2 + 1));

  return (
    <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#646A72] mb-3">
        <span className="font-medium text-[#1C2024]">Architectural Site & Elevation Blueprint</span>
        <span className="font-mono tabular-nums">
          {project.surveyNumber} · {project.landExtentSqm} sq.m
        </span>
      </div>
      <svg viewBox="0 0 560 220" className="w-full h-44 border border-[#DCD8D0] bg-white" aria-label="Project architectural blueprint schematic">
        <defs>
          <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#EFECE6" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="560" height="220" fill="url(#cadGrid)" />

        {/* Plot Boundary Polygon */}
        <rect x="28" y="24" width="230" height="168" fill="none" stroke="#1B663E" strokeWidth="1.3" strokeDasharray="5 3" />
        <text x="36" y="40" fill="#1B663E" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono">
          PLOT BOUNDARY · {project.landExtentSqm} SQ.M
        </text>
        <text x="36" y="182" fill="#646A72" fontSize="8.5" fontFamily="JetBrains Mono">
          COORD: {project.coordinates}
        </text>

        {/* Building Elevation Grid */}
        <g transform="translate(65, 58)">
          <rect
            x="0"
            y={100 - floors * 8}
            width="156"
            height={floors * 8 + 12}
            fill="#F3EFEA"
            stroke="#1C2024"
            strokeWidth="1.2"
          />
          {Array.from({ length: floors }).map((_, fIdx) =>
            Array.from({ length: cols }).map((__, cIdx) => {
              const cellW = 132 / cols;
              const x = 12 + cIdx * cellW;
              const y = 104 - (fIdx + 1) * 8;
              return (
                <rect
                  key={`${fIdx}-${cIdx}`}
                  x={x}
                  y={y}
                  width={cellW - 4}
                  height={5}
                  fill={fIdx / floors <= project.actualProgressPercent / 100 ? '#8E2800' : '#DCD8D0'}
                  fillOpacity={0.9}
                />
              );
            })
          )}
        </g>

        {/* Right Side Stage Timeline & Specs */}
        <g transform="translate(285, 32)">
          <text x="0" y="10" fill="#1C2024" fontSize="11" fontWeight="700" fontFamily="Cormorant Garamond, serif">
            {project.category.toUpperCase()} SCHEMATIC
          </text>
          <text x="0" y="28" fill="#646A72" fontSize="9.5" fontFamily="JetBrains Mono">
            {project.blocks} BLOCK(S) · {project.floors} FLOOR(S) · {project.totalUnits} UNIT(S)
          </text>
          <text x="0" y="44" fill="#646A72" fontSize="9.5" fontFamily="JetBrains Mono">
            BUILT-UP: {project.areaSqFt.toLocaleString()} SQ.FT
          </text>

          {/* Progress Rail */}
          <text x="0" y="84" fill="#1C2024" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono">
            STAGE: {project.stage.toUpperCase()} ({project.actualProgressPercent}%)
          </text>
          <rect x="0" y="94" width="240" height="8" fill="#EFECE6" stroke="#DCD8D0" />
          <rect
            x="0"
            y="94"
            width={Math.max(8, (240 * project.actualProgressPercent) / 100)}
            height="8"
            fill="#8E2800"
          />

          {/* Milestones dots */}
          {['Pre-reg', 'Reg', 'Const', 'Comp', 'Handover'].map((lbl, idx) => {
            const x = idx * 58;
            const active = (idx / 4) * 100 <= project.actualProgressPercent;
            return (
              <g key={lbl} transform={`translate(${x}, 125)`}>
                <circle cx="6" cy="0" r="4" fill={active ? '#1B663E' : '#DCD8D0'} />
                <text x="0" y="16" fill={active ? '#1C2024' : '#646A72'} fontSize="8.5" fontFamily="JetBrains Mono">
                  {lbl}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

/* ============================================================================
 * C. REGULATORY INTELLIGENCE NETWORK VISUAL
 * ============================================================================ */
export const RegulatoryNetworkVisual: React.FC<{ project: ProjectRecord }> = ({ project }) => (
  <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
    <div className="flex items-center justify-between text-xs text-[#646A72] mb-2">
      <span className="font-medium text-[#1C2024]">Rule-to-Evidence Relationship Graph</span>
      <span className="font-mono">{project.stage}</span>
    </div>
    <svg viewBox="0 0 560 155" className="w-full h-36 border border-[#DCD8D0] bg-white" aria-label="Central Act and Tamil Nadu Rules mapping diagram">
      <path d="M 140 42 C 210 42, 210 78, 280 78" fill="none" stroke="#8E2800" strokeWidth="1.4" />
      <path d="M 140 112 C 210 112, 210 78, 280 78" fill="none" stroke="#9A6300" strokeWidth="1.4" />
      <path d="M 280 78 C 350 78, 350 38, 415 38" fill="none" stroke="#1B663E" strokeWidth="1.3" />
      <path d="M 280 78 C 350 78, 350 78, 415 78" fill="none" stroke="#1B663E" strokeWidth="1.3" />
      <path d="M 280 78 C 350 78, 350 118, 415 118" fill="none" stroke="#646A72" strokeWidth="1.3" strokeDasharray="3 3" />

      <rect x="16" y="20" width="128" height="44" fill="#FAF8F5" stroke="#8E2800" />
      <text x="26" y="39" fill="#1C2024" fontSize="10" fontWeight="600">Central Act 2016</text>
      <text x="26" y="53" fill="#646A72" fontSize="8.5" fontFamily="JetBrains Mono">Sec 3 · 4 · 11 · 13 · 18</text>

      <rect x="16" y="90" width="128" height="44" fill="#FAF8F5" stroke="#9A6300" />
      <text x="26" y="109" fill="#1C2024" fontSize="10" fontWeight="600">TN RERA Rules 2017</text>
      <text x="26" y="123" fill="#646A72" fontSize="8.5" fontFamily="JetBrains Mono">Rule 3 · 5 · 9 · 17 · 18</text>

      <rect x="220" y="54" width="120" height="48" fill="#F3EFEA" stroke="#1C2024" strokeWidth="1.3" />
      <text x="280" y="74" textAnchor="middle" fill="#1C2024" fontSize="9.5" fontWeight="600">Project Filter</text>
      <text x="280" y="90" textAnchor="middle" fill="#8E2800" fontSize="8.5" fontFamily="JetBrains Mono">
        {project.exemption.status}
      </text>

      <rect x="405" y="20" width="140" height="34" fill="#FAF8F5" stroke="#1B663E" />
      <text x="415" y="40" fill="#1C2024" fontSize="9">Rule 3 Dossier & Title</text>

      <rect x="405" y="61" width="140" height="34" fill="#FAF8F5" stroke="#1B663E" />
      <text x="415" y="81" fill="#1C2024" fontSize="9">70% Bank & Rule 5 Certs</text>

      <rect x="405" y="102" width="140" height="34" fill="#FAF8F5" stroke="#DCD8D0" />
      <text x="415" y="122" fill="#646A72" fontSize="9">Sec 11 Quarterly Updates</text>
    </svg>
  </div>
);

/* ============================================================================
 * D. DOCUMENT VERIFICATION & OCR SCANNER VISUAL
 * ============================================================================ */
export const OcrScannerVisual: React.FC<{ document?: DocumentRecord }> = ({ document }) => {
  const hasMismatch = document?.verificationOutcome === 'Potential mismatch';
  return (
    <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
      <div className="flex items-center justify-between text-xs mb-3">
        <span className="font-medium text-[#1C2024]">OCR Extraction & Field Cross-Check Pipeline</span>
        <span className="font-mono text-[#646A72]">
          {document ? document.verificationOutcome : 'Ready to scan'}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative h-32 overflow-hidden border border-[#DCD8D0] bg-white p-3 font-mono text-[10px] text-[#646A72]">
          <div className="animate-ocr-scan pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-[#8E2800] shadow-[0_0_8px_rgba(142,40,0,0.45)]" />
          <div className="text-[#1C2024] font-semibold mb-1">
            {document ? document.documentType : 'SAMPLE DOCUMENT STREAM'}
          </div>
          <div className="truncate">Promoter: {document?.extractedFields.promoterName || 'Pending upload'}</div>
          <div className={`truncate ${hasMismatch ? 'text-[#8E2800] font-semibold' : 'text-[#1B663E]'}`}>
            Survey: {document?.extractedFields.surveyNumber || 'Awaiting extraction'}
          </div>
          <div className="truncate">Extent: {document?.extractedFields.landExtent || '—'}</div>
          <div className="truncate">Ref: {document?.extractedFields.registrationNumber || '—'}</div>
          <div className="mt-2 text-[9px] text-[#646A72]">
            OCR identifies text fields only; cannot authenticate signatures or seals.
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2 text-xs">
          {(document?.crossChecks || []).slice(0, 3).map((chk) => (
            <div
              key={chk.field}
              className="flex items-center justify-between border border-[#DCD8D0] bg-white px-3 py-1.5"
            >
              <span className="text-[#646A72]">{chk.field}</span>
              <span className={chk.matched ? 'text-[#1B663E] font-medium' : 'text-[#8E2800] font-semibold'}>
                {chk.matched ? 'Matched' : 'Mismatch'}
              </span>
            </div>
          ))}
          {!document && (
            <div className="text-xs text-[#646A72]">Select or upload a document to inspect OCR field matches.</div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * E. FINANCIAL COMPLIANCE MONITORING VISUAL
 * ============================================================================ */
export const FinancialFlowVisual: React.FC<{ account: FinancialAccountRecord | null }> = ({ account }) => {
  if (!account) return null;
  const pool = Math.max(1, account.seventyPercentAllocatedInr);
  const withdrawnPct = Math.min(100, Math.round((account.withdrawnAmountInr / pool) * 100));
  const expPct = Math.min(100, Math.round((account.certifiedExpenditureInr / pool) * 100));
  const isOver = account.withdrawnAmountInr > account.certifiedExpenditureInr;

  return (
    <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
        <span className="font-medium text-[#1C2024]">
          Separate Account Evidence Monitor — Sec 4(2)(l)(D) & TN Rule 5
        </span>
        <span className="font-mono text-[#646A72]">Evidence Tracking Only · Not a Bank/Escrow</span>
      </div>
      <div className="space-y-3 text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[#646A72]">70% Statutory Project Pool (Sec 4(2)(l)(D))</span>
            <span className="font-mono tabular-nums text-[#1C2024]">
              ₹{(account.seventyPercentAllocatedInr / 100000).toFixed(2)} L
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#EFECE6] border border-[#DCD8D0] overflow-hidden">
            <div className="h-full bg-[#1B663E]" style={{ width: '100%' }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[#646A72]">Certified Construction Expenditure (TN Rule 5)</span>
            <span className="font-mono tabular-nums text-[#1C2024]">
              ₹{(account.certifiedExpenditureInr / 100000).toFixed(2)} L ({expPct}%)
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#EFECE6] border border-[#DCD8D0] overflow-hidden">
            <div className="h-full bg-[#1B663E]" style={{ width: `${expPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[#646A72]">Cumulative Withdrawals Recorded</span>
            <span className={`font-mono tabular-nums ${isOver ? 'text-[#8E2800] font-semibold' : 'text-[#1C2024]'}`}>
              ₹{(account.withdrawnAmountInr / 100000).toFixed(2)} L ({withdrawnPct}%)
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#EFECE6] border border-[#DCD8D0] overflow-hidden">
            <div className={`h-full ${isOver ? 'bg-[#8E2800]' : 'bg-[#9A6300]'}`} style={{ width: `${withdrawnPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * F. COMPLIANCE MONITORING CIRCULAR PROGRESS GAUGE
 * ============================================================================ */
export const ComplianceGaugeVisual: React.FC<{ checks: ComplianceCheckRecord[] }> = ({ checks }) => {
  const total = checks.length;
  const completed = checks.filter((c) => c.status === 'Completed').length;
  const pending = checks.filter((c) => c.status === 'Pending').length;
  const overdue = checks.filter((c) => c.status === 'Overdue').length;
  const review = checks.filter((c) => c.status === 'Requires Review').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const r = 48;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="flex flex-wrap items-center gap-6 border border-[#DCD8D0] bg-white p-4">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#EFECE6" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={pct >= 80 ? '#1B663E' : pct >= 50 ? '#9A6300' : '#8E2800'}
            strokeWidth="10"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-xl font-bold tabular-nums text-[#1C2024]">{pct}%</span>
          <span className="text-[10px] text-[#646A72]">Verified</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs">
        <div>
          <span className="text-[#646A72]">Completed</span>
          <div className="font-mono text-base font-semibold tabular-nums text-[#1B663E]">{completed}</div>
        </div>
        <div>
          <span className="text-[#646A72]">Pending</span>
          <div className="font-mono text-base font-semibold tabular-nums text-[#9A6300]">{pending}</div>
        </div>
        <div>
          <span className="text-[#646A72]">Overdue</span>
          <div className="font-mono text-base font-semibold tabular-nums text-[#8E2800]">{overdue}</div>
        </div>
        <div>
          <span className="text-[#646A72]">Requires Review</span>
          <div className="font-mono text-base font-semibold tabular-nums text-[#1C2024]">{review}</div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * I. BLOCKCHAIN EVIDENCE INTEGRITY CHAIN VISUAL
 * ============================================================================ */
export const BlockchainChainVisual: React.FC<{ document: DocumentRecord }> = ({ document }) => (
  <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
    <div className="flex items-center justify-between text-xs mb-3">
      <span className="font-medium text-[#1C2024]">SHA-256 Evidence Integrity Chain</span>
      <span className="font-mono text-[#1B663E]">
        {document.integrityVerified ? 'Hash Matches Stored Version' : 'Hash Mismatch'}
      </span>
    </div>
    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 text-[11px] font-mono">
      <div className="flex-1 border border-[#DCD8D0] bg-white p-2.5">
        <div className="text-[#646A72]">Previous Version Hash</div>
        <div className="mt-1 truncate text-[#1C2024]">{document.previousHash}</div>
      </div>
      <div className="text-center text-[#646A72] px-1">→</div>
      <div className="flex-1 border border-[#1B663E] bg-white p-2.5">
        <div className="text-[#1B663E]">Current Version Hash (v{document.versions.length})</div>
        <div className="mt-1 truncate text-[#1C2024]">{document.hash}</div>
        <div className="mt-1 text-[10px] text-[#646A72]">{new Date(document.uploadedAt).toLocaleString()}</div>
      </div>
    </div>
    <p className="mt-2.5 text-[11px] text-[#646A72]">
      Note: A matching hash verifies file integrity relative to the stored version; it does not establish legal authenticity or government issuer validity.
    </p>
  </div>
);

/* ============================================================================
 * H. PROPERTY VISUAL GALLERY (Photo + Unique Architectural Elevation + Site Plot SVG)
 * ============================================================================ */
export const PropertyVisualGallery: React.FC<{
  project: ProjectRecord;
  compact?: boolean;
}> = ({ project, compact = false }) => {
  const [slide, setSlide] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const imgSrc = CATEGORY_IMAGES[project.category];
  const altText = `${project.projectName} — ${CATEGORY_ALT_LABELS[project.category]}`;

  if (compact) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFEA] border-b border-[#DCD8D0]">
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt={altText}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${getImageFocalClass(project.imageVariant)} transition-transform duration-300 group-hover:scale-[1.03]`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#FAF8F5] p-4 text-center">
            <Building2 className="h-8 w-8 text-[#646A72]" />
            <span className="mt-2 text-xs text-[#646A72]">{project.category} · DEMO Visual</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C2024]/85 via-transparent to-black/15" />
        <div className="absolute top-2.5 left-2.5 bg-[#F7F5F0]/95 px-2 py-0.5 font-mono text-[10px] text-[#1C2024] border border-[#1C2024]">
          DEMO · {project.id}
        </div>
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono text-white">
          <span>{project.category}</span>
          <span className="tabular-nums">{project.areaSqFt.toLocaleString()} sq.ft</span>
        </div>
      </div>
    );
  }

  const slides = [
    { label: 'Exterior View (Category Photo)' },
    { label: 'Architectural Elevation CAD (Property Specific)' },
    { label: 'Survey & Site Plan Schematic' },
  ];

  return (
    <div className="space-y-2.5">
      <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#DCD8D0] bg-[#FAF8F5]">
        {slide === 0 && (
          <>
            {!imgFailed ? (
              <img
                src={imgSrc}
                alt={altText}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-full w-full object-cover ${getImageFocalClass(project.imageVariant)}`}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#FAF8F5]">
                <Building2 className="h-10 w-10 text-[#646A72]" />
                <span className="mt-2 text-xs text-[#646A72]">Category Architectural Preview</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C2024]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
              <span>{project.projectName} · {project.locality}</span>
              <span className="font-mono text-[11px] text-white/85">DEMO ARCHITECTURAL PREVIEW</span>
            </div>
          </>
        )}

        {slide === 1 && (
          <div className="h-full w-full p-4 flex flex-col justify-between bg-[#FAF8F5]">
            <div className="flex items-center justify-between text-xs font-mono text-[#646A72]">
              <span>ELEVATION DRAWING · {project.id}</span>
              <span>{project.bhkOrUnitType} · {project.floors} FLOOR(S)</span>
            </div>
            <ArchitecturalBlueprintVisual project={project} />
          </div>
        )}

        {slide === 2 && (
          <div className="h-full w-full p-4 flex flex-col justify-between bg-[#FAF8F5]">
            <div className="flex items-center justify-between text-xs font-mono text-[#646A72]">
              <span>SURVEY PARCEL · {project.surveyNumber}</span>
              <span>{project.landExtentSqm} SQ. METRES</span>
            </div>
            <svg viewBox="0 0 460 180" className="w-full h-44 border border-[#DCD8D0] bg-white">
              <rect x="30" y="20" width="220" height="140" fill="#FAF8F5" stroke="#1B663E" strokeWidth="1.5" />
              <line x1="30" y1="90" x2="250" y2="90" stroke="#DCD8D0" strokeDasharray="4 3" />
              <line x1="140" y1="20" x2="140" y2="160" stroke="#DCD8D0" strokeDasharray="4 3" />
              <text x="140" y="85" textAnchor="middle" fill="#1C2024" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
                {project.surveyNumber}
              </text>
              <text x="140" y="105" textAnchor="middle" fill="#1B663E" fontSize="10" fontFamily="JetBrains Mono">
                EXTENT: {project.landExtentSqm} SQ.M
              </text>
              <g transform="translate(275, 32)">
                <text x="0" y="14" fill="#1C2024" fontSize="10" fontWeight="700">LOCATION TELEMETRY</text>
                <text x="0" y="34" fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">{project.locality}, {project.district}</text>
                <text x="0" y="50" fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">PIN: {project.pinCode}</text>
                <text x="0" y="66" fill="#646A72" fontSize="9" fontFamily="JetBrains Mono">{project.coordinates}</text>
                <text x="0" y="92" fill="#8E2800" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono">
                  {project.plotDimensions || `${project.blocks} Block(s) / ${project.totalUnits} Unit(s)`}
                </text>
              </g>
            </svg>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSlide((s) => (s + slides.length - 1) % slides.length)}
          aria-label="Previous visual"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 border border-[#1C2024] bg-white/95 p-1.5 text-[#1C2024] hover:bg-[#8E2800] hover:text-white cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setSlide((s) => (s + 1) % slides.length)}
          aria-label="Next visual"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 border border-[#1C2024] bg-white/95 p-1.5 text-[#1C2024] hover:bg-[#8E2800] hover:text-white cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {slides.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setSlide(idx)}
            className={`px-3 py-1.5 text-xs border transition-colors whitespace-nowrap cursor-pointer ${
              slide === idx
                ? 'border-[#8E2800] bg-[#8E2800] text-white font-medium'
                : 'border-[#DCD8D0] bg-white text-[#646A72] hover:text-[#1C2024]'
            }`}
          >
            {idx + 1}. {s.label}
          </button>
        ))}
      </div>
    </div>
  );
};
