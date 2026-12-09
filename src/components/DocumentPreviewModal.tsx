import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  History,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DocumentRecord, ProjectRecord } from '../../shared/types';
import { BlockchainChainVisual, OcrScannerVisual } from './Visuals';

export const DocumentPreviewModal: React.FC<{
  document: DocumentRecord;
  project?: ProjectRecord;
  onClose: () => void;
}> = ({ document, project, onClose }) => {
  const handleDownloadSampleText = () => {
    const content = [
      `RERA TRACK — SAMPLE / DEMO DOCUMENT EXPORT`,
      `Title: ${document.title}`,
      `Category: ${document.domainCategory} (${document.classification})`,
      `Project: ${project?.projectName || document.projectId}`,
      `Builder: ${project?.promoterName || document.extractedFields.promoterName}`,
      `Legal Reference: ${document.legalReference}`,
      `Issue Date: ${document.issueDate} | Validity: ${document.validityDate}`,
      `Verification Status: ${document.verificationOutcome}`,
      `SHA-256 Hash: ${document.hash}`,
      ``,
      `--- SAMPLE CONTENT (FICTIONAL DEMO ONLY) ---`,
      document.sampleDocumentBody,
      ``,
      `--- OCR EXTRACTED TEXT PREVIEW ---`,
      document.ocrRawText,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.id}_DEMO_PREVIEW.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2024]/70 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border-2 border-[#1C2024] bg-[#F7F5F0] text-[#1C2024] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#1C2024] bg-white px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#646A72]">
              <span className="font-mono font-semibold text-[#8E2800]">DEMO DOCUMENT</span>
              <span>·</span>
              <span>{document.domainCategory}</span>
              <span>·</span>
              <span>{document.classification}</span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#1C2024] truncate">
              {document.title}
            </h3>
            <div className="mt-0.5 text-xs text-[#646A72]">
              {project ? `${project.promoterName} — ${project.projectName}` : document.projectId} · {document.legalReference}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadSampleText}
              className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FAF8F5] px-3 py-1.5 font-mono text-xs font-medium text-[#1C2024] hover:bg-[#1C2024] hover:text-white cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export Sample
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="border border-[#DCD8D0] p-1.5 text-[#646A72] hover:text-[#1C2024] hover:border-[#1C2024] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Special Watermarked DEMO PAN Visual OR Formatted Sample Document Sheet */}
          {document.isPanDemo ? (
            <div className="border border-[#DCD8D0] bg-white p-5">
              <div className="mb-3 flex items-center justify-between text-xs text-[#646A72]">
                <span>Fictional Watermarked PAN Preview (TN Rule 3(1)(a))</span>
                <span className="font-mono font-semibold text-[#8E2800]">MASKED SAMPLE · NOT REAL</span>
              </div>
              <div className="relative mx-auto max-w-md overflow-hidden border-2 border-[#1C2024] bg-gradient-to-br from-[#F3EFEA] via-[#FAF8F5] to-[#EFECE6] p-5 shadow-sm">
                {/* Diagonal Visible Watermark */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center -rotate-12 opacity-20">
                  <span className="font-mono text-2xl font-bold tracking-widest text-[#8E2800] border-2 border-[#8E2800] px-4 py-1">
                    SAMPLE / DEMO ONLY
                  </span>
                </div>
                <div className="relative z-10 flex items-start justify-between border-b border-[#DCD8D0] pb-2">
                  <div>
                    <div className="text-[10px] font-mono tracking-wider text-[#646A72]">
                      SIMULATED ACADEMIC PROTOTYPE RECORD
                    </div>
                    <div className="text-sm font-bold text-[#1C2024]">PERMANENT ACCOUNT NUMBER (DEMO)</div>
                  </div>
                  <div className="border border-[#8E2800] bg-[#8E2800]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#8E2800]">
                    DEMO PAN
                  </div>
                </div>
                <div className="relative z-10 mt-4 grid grid-cols-3 gap-4 items-center">
                  <div className="col-span-2 space-y-2">
                    <div>
                      <div className="text-[10px] text-[#646A72]">Promoter / Entity Name</div>
                      <div className="text-xs font-semibold text-[#1C2024]">
                        {project?.companyName || document.extractedFields.promoterName}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#646A72]">Masked Demo PAN Number</div>
                      <div className="font-mono text-base font-bold tracking-widest text-[#1B663E]">
                        {document.extractedFields.panMasked || project?.maskedPan || 'AADCRXXXX1F'}
                      </div>
                    </div>
                    <div className="flex gap-4 text-[10px] text-[#646A72]">
                      <span>Issue: {document.issueDate}</span>
                      <span>Status: Demo Validated</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center border border-[#DCD8D0] bg-white p-2 text-center">
                    <ShieldCheck className="h-8 w-8 text-[#646A72]" />
                    <span className="mt-1 font-mono text-[9px] text-[#646A72]">FICTIONAL QR / ID</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden border border-[#DCD8D0] bg-white p-5">
              <div className="pointer-events-none absolute right-6 top-6 rotate-12 border border-[#8E2800]/45 px-3 py-1 font-mono text-xs font-semibold text-[#8E2800]/70">
                SAMPLE / DEMO PROTOTYPE
              </div>
              <div className="flex items-center gap-2 text-xs text-[#646A72] mb-2">
                <FileText className="h-4 w-4 text-[#8E2800]" />
                <span>Document Content Preview · {document.fileName} ({document.fileSizeKb} KB)</span>
              </div>
              <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#1C2024]">
                {document.sampleDocumentBody}
              </p>
            </div>
          )}

          {/* Metadata & Alerts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="border border-[#DCD8D0] bg-white p-3">
              <div className="text-[#646A72]">Issue Date</div>
              <div className="mt-1 font-mono tabular-nums text-[#1C2024]">{document.issueDate}</div>
            </div>
            <div className="border border-[#DCD8D0] bg-white p-3">
              <div className="text-[#646A72]">Validity / Expiry</div>
              <div className="mt-1 font-mono tabular-nums text-[#1C2024]">{document.validityDate}</div>
            </div>
            <div className="border border-[#DCD8D0] bg-white p-3">
              <div className="text-[#646A72]">Act / TN Rule</div>
              <div className="mt-1 font-medium text-[#1C2024]">{document.legalReference}</div>
            </div>
            <div className="border border-[#DCD8D0] bg-white p-3">
              <div className="text-[#646A72]">Verification Status</div>
              <div
                className={`mt-1 font-semibold ${
                  document.verificationOutcome === 'Passed configured checks'
                    ? 'text-[#1B663E]'
                    : 'text-[#8E2800]'
                }`}
              >
                {document.verificationOutcome}
              </div>
            </div>
          </div>

          {(document.mismatchAlerts.length > 0 || document.missingInfoAlerts.length > 0) && (
            <div className="border border-[#8E2800] bg-[#8E2800]/10 p-4 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#8E2800]">
                <AlertTriangle className="h-4 w-4" />
                Mismatch & Completeness Alerts
              </div>
              {document.mismatchAlerts.map((m, i) => (
                <div key={i} className="text-[#1C2024]">• {m}</div>
              ))}
              {document.missingInfoAlerts.map((m, i) => (
                <div key={i} className="text-[#9A6300]">• {m}</div>
              ))}
            </div>
          )}

          {/* OCR Scanner Visual & Extracted Fields */}
          <OcrScannerVisual document={document} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-[#DCD8D0] bg-white p-4">
              <div className="text-xs font-semibold text-[#1C2024] mb-2">Extracted Sample Fields</div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Project Name</dt>
                  <dd className="text-right font-mono text-[#1C2024]">{document.extractedFields.projectName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Promoter</dt>
                  <dd className="text-right font-mono text-[#1C2024]">{document.extractedFields.promoterName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Survey No.</dt>
                  <dd className="text-right font-mono text-[#1C2024]">{document.extractedFields.surveyNumber}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Land Extent</dt>
                  <dd className="text-right font-mono text-[#1C2024]">{document.extractedFields.landExtent}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Reg. Reference</dt>
                  <dd className="text-right font-mono text-[#1C2024]">{document.extractedFields.registrationNumber}</dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#DCD8D0] bg-white p-4">
              <div className="text-xs font-semibold text-[#1C2024] mb-2">Raw OCR Output Preview</div>
              <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap border border-[#DCD8D0] bg-[#FAF8F5] p-2.5 font-mono text-[11px] text-[#646A72]">
                {document.ocrRawText}
              </pre>
            </div>
          </div>

          {/* Cross-Verification Table */}
          <div className="border border-[#DCD8D0] bg-white overflow-hidden">
            <div className="border-b border-[#DCD8D0] px-4 py-2.5 text-xs font-semibold text-[#1C2024]">
              Cross-Verification Results Against Project Master Record
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#646A72]">
                  <tr>
                    <th className="px-4 py-2 font-medium">Field</th>
                    <th className="px-4 py-2 font-medium">Document OCR Value</th>
                    <th className="px-4 py-2 font-medium">Project Master Value</th>
                    <th className="px-4 py-2 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8D0]">
                  {document.crossChecks.map((row) => (
                    <tr key={row.field}>
                      <td className="px-4 py-2 text-[#1C2024]">{row.field}</td>
                      <td className="px-4 py-2 font-mono text-[#646A72]">{row.documentValue}</td>
                      <td className="px-4 py-2 font-mono text-[#646A72]">{row.projectRecordValue}</td>
                      <td className="px-4 py-2">
                        {row.matched ? (
                          <span className="inline-flex items-center gap-1 text-[#1B663E] font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Matched
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#8E2800] font-semibold">
                            <AlertTriangle className="h-3.5 w-3.5" /> Mismatch
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Blockchain Evidence Integrity */}
          <BlockchainChainVisual document={document} />

          {/* Version History */}
          <div className="border border-[#DCD8D0] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2024] mb-3">
              <History className="h-4 w-4 text-[#646A72]" />
              Document Version History
            </div>
            <div className="space-y-2 text-xs">
              {document.versions.map((ver) => (
                <div
                  key={ver.version}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#1C2024]">v{ver.version}</span>
                    <span className="mx-2 text-[#646A72]">·</span>
                    <span className="text-[#1C2024]">{ver.fileName}</span>
                    <span className="mx-2 text-[#646A72]">·</span>
                    <span className="text-[#646A72]">{ver.notes}</span>
                  </div>
                  <div className="font-mono text-[11px] text-[#646A72]">
                    {ver.fileHash.slice(0, 14)}… · {ver.uploadedAt.slice(0, 10)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
