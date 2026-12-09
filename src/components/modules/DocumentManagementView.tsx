import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Eye,
  FileSearch,
  Upload,
} from 'lucide-react';
import { DocumentRecord, ProjectRecord, UserAccount } from '../../../shared/types';
import { api } from '../../utils/api';
import { OcrScannerVisual } from '../Visuals';

export const DocumentManagementView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  documents: DocumentRecord[];
  onInspectDocument: (doc: DocumentRecord, project: ProjectRecord) => void;
  onRefreshWorkspace: () => void;
  onNextModule: () => void;
}> = ({ user, project, documents, onInspectDocument, onRefreshWorkspace, onNextModule }) => {
  const [domainFilter, setDomainFilter] = useState<'All' | DocumentRecord['domainCategory']>('All');
  const [subView, setSubView] = useState<'library' | 'upload'>('library');

  // Interactive Upload & OCR State
  const [docType, setDocType] = useState('Land Title Deed');
  const [domainCat, setDomainCat] = useState<DocumentRecord['domainCategory']>(
    user.role === 'buyer' ? 'Buyer Document' : 'Promoter Document'
  );
  const [fileName, setFileName] = useState(`${project.id}_title_upload.pdf`);
  const [ocrInputText, setOcrInputText] = useState(
    `Registered Land Title Deed (DEMO)\nProject: ${project.projectName}\nPromoter: ${project.promoterName}\nSurvey No: ${project.surveyNumber}\nLand Extent: ${project.landExtentSqm} sq. m.\nLocation: ${project.address}\nRegistration: ${project.registrationNumber}`
  );
  const [extracted, setExtracted] = useState<DocumentRecord['extractedFields'] | null>(null);
  const [ocrSummary, setOcrSummary] = useState<string | null>(null);
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    doc: DocumentRecord;
    riskTitle?: string;
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  React.useEffect(() => {
    setFileName(`${project.id}_title_upload.pdf`);
    setOcrInputText(
      `Registered Land Title Deed (DEMO)\nProject: ${project.projectName}\nPromoter: ${project.promoterName}\nSurvey No: ${project.surveyNumber}\nLand Extent: ${project.landExtentSqm} sq. m.\nLocation: ${project.address}\nRegistration: ${project.registrationNumber}`
    );
    setExtracted(null);
    setUploadResult(null);
  }, [project.id]);

  const filteredDocs = useMemo(() => {
    if (domainFilter === 'All') return documents;
    return documents.filter((d) => d.domainCategory === domainFilter);
  }, [documents, domainFilter]);

  const panDoc = documents.find((d) => d.isPanDemo);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setOcrInputText(reader.result);
      };
      reader.readAsText(file);
    }
  };

  const handleRunOcr = async () => {
    setErr(null);
    setLoadingOcr(true);
    try {
      const res = await api.ocrPreview({
        projectId: project.id,
        documentType: docType,
        rawText: ocrInputText,
      });
      setExtracted(res.extracted);
      setOcrSummary(res.summary);
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'OCR analysis failed');
    } finally {
      setLoadingOcr(false);
    }
  };

  const handleInjectMismatchDemo = () => {
    setDocType('Land Title Deed');
    setFileName(`${project.id}_mismatch_deed.pdf`);
    setOcrInputText(
      `Land Title Deed Extract (DEMO TEST)\nProject: ${project.projectName}\nPromoter: ${project.promoterName}\nSurvey No: S.No. 999/8Z (Conflicting Parcel)\nLand Extent: ${project.landExtentSqm} sq. m.\nLocation: ${project.address}`
    );
    setExtracted(null);
    setUploadResult(null);
  };

  const handleConfirmUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extracted) return;
    setSubmitting(true);
    setErr(null);
    try {
      const res = await api.uploadDocument({
        projectId: project.id,
        title: `${docType} — ${project.projectName}`,
        documentType: docType,
        domainCategory: domainCat,
        classification: domainCat === 'Buyer Document' ? 'Supporting evidence' : 'Statutory requirement',
        legalReference: docType.includes('PAN')
          ? 'TN Rule 3(1)(a)'
          : docType.includes('Title')
          ? 'TN Rule 3(1)(c)'
          : docType.includes('CA') || docType.includes('Engineer')
          ? 'TN Rule 5'
          : 'TN Rule 3(1)(g)',
        fileName,
        mimeType: fileName.endsWith('.png')
          ? 'image/png'
          : fileName.endsWith('.jpg')
          ? 'image/jpeg'
          : 'application/pdf',
        fileSizeKb: 312,
        ocrRawText: ocrInputText,
        extractedFields: extracted,
      });
      setUploadResult({
        doc: res.document,
        riskTitle: res.generatedRisk?.title,
      });
      onRefreshWorkspace();
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 3 · TN Rule 3 Dossier, OCR Cross-Verification & SHA-256 Integrity
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Document Management & Verification — {project.projectName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView(subView === 'library' ? 'upload' : 'library')}
            className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800]"
          >
            <Upload className="h-3.5 w-3.5 text-[#8E2800]" />
            {subView === 'library' ? 'Upload & Run OCR' : 'Back to Document Library'}
          </button>
          <button
            type="button"
            onClick={onNextModule}
            className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            Next: Financial Compliance <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Prominent Clickable DEMO PAN Card Callout */}
      {panDoc && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#1C2024] bg-[#FAF8F5] p-4">
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-[#8E2800] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#1C2024]">
                Viewable Fictional DEMO PAN Card — {project.promoterName} ({project.maskedPan})
              </div>
              <div className="text-xs text-[#646A72]">
                TN Rule 3(1)(a) · Visibly watermarked sample document with OCR extraction and hash chain.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onInspectDocument(panDoc, project)}
            className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            <Eye className="h-3.5 w-3.5" /> Open DEMO PAN Card
          </button>
        </div>
      )}

      {subView === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(['All', 'Promoter Document', 'Financial Document', 'Buyer Document'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDomainFilter(cat)}
                  className={`px-3 py-1.5 font-mono text-[11px] whitespace-nowrap ${
                    domainFilter === cat
                      ? 'bg-[#1C2024] text-white font-semibold'
                      : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#646A72]">
              Click any document to open full inspection & OCR preview
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onInspectDocument(doc, project)}
                className="flex flex-col justify-between border border-[#DCD8D0] bg-[#FFFFFF] p-4 text-left transition-colors hover:border-2 hover:border-[#1C2024]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#646A72]">
                    <span>{doc.domainCategory}</span>
                    <span className="font-mono text-[#8E2800]">{doc.legalReference}</span>
                  </div>
                  <div className="text-sm font-bold text-[#1C2024] line-clamp-1">{doc.title}</div>
                  <div className="text-[11px] text-[#646A72]">{doc.classification}</div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#DCD8D0] pt-3 text-xs">
                  <span
                    className={`font-semibold ${
                      doc.verificationOutcome === 'Passed configured checks'
                        ? 'text-[#1B663E]'
                        : 'text-[#8E2800]'
                    }`}
                  >
                    {doc.verificationOutcome}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1C2024]">
                    <Eye className="h-3.5 w-3.5" /> Inspect
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {subView === 'upload' && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD8D0] pb-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1C2024]">
                Document Upload, OCR Extraction & Cross-Verification
              </h2>
              <p className="text-xs text-[#646A72]">
                OCR extracts text fields for comparison against project records. It does not authenticate legal titles or signatures.
              </p>
            </div>
            {user.role !== 'buyer' && (
              <button
                type="button"
                onClick={handleInjectMismatchDemo}
                className="border border-[#9A6300] bg-[#9A6300]/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#9A6300] hover:bg-[#9A6300]/20"
              >
                Load Mismatch Test Sample
              </button>
            )}
          </div>

          {err && (
            <div className="border border-[#8E2800] bg-[#8E2800]/10 p-3 text-xs text-[#8E2800] font-medium">
              {err}
            </div>
          )}

          {uploadResult && (
            <div className="border border-[#1B663E] bg-[#1B663E]/10 p-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1B663E]">
                  <CheckCircle2 className="inline h-4 w-4 mr-1" />
                  Document Saved & Verified: {uploadResult.doc.verificationOutcome}
                </span>
                <button
                  type="button"
                  onClick={() => onInspectDocument(uploadResult.doc, project)}
                  className="underline font-semibold text-[#1C2024]"
                >
                  Open Document Preview
                </button>
              </div>
              {uploadResult.riskTitle && (
                <div className="text-[#8E2800] font-medium">
                  <AlertTriangle className="inline h-3.5 w-3.5 mr-1" />
                  Risk Alert Auto-Generated: {uploadResult.riskTitle} (View in Risk Alerts module)
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Document Category</label>
              <select
                value={domainCat}
                onChange={(e) => setDomainCat(e.target.value as DocumentRecord['domainCategory'])}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              >
                {user.role !== 'buyer' && <option value="Promoter Document">Promoter Document</option>}
                {user.role !== 'buyer' && <option value="Financial Document">Financial Document</option>}
                <option value="Buyer Document">Buyer Document</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              >
                <option value="Land Title Deed">Land Title Deed (Rule 3(1)(c))</option>
                <option value="Encumbrance Certificate">Encumbrance Certificate (Rule 3(1)(d))</option>
                <option value="Approved Plan & Building Approval">Approved Plan (Rule 3(1)(g))</option>
                <option value="Engineer Certificate">Engineer Certificate (Rule 5)</option>
                <option value="Chartered Accountant Certificate">CA Certificate (Rule 5)</option>
                <option value="Payment Receipt">Buyer Payment Receipt</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Select File (PDF / PNG / JPG / TXT)</label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt"
                onChange={handleFileChange}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-2.5 py-1.5 text-[#646A72]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">
              Document Text / OCR Stream (Editable for Simulation)
            </label>
            <textarea
              rows={5}
              value={ocrInputText}
              onChange={(e) => setOcrInputText(e.target.value)}
              className="w-full border border-[#DCD8D0] bg-[#FAF8F5] p-3 font-mono text-xs text-[#1C2024]"
            />
          </div>

          <button
            type="button"
            disabled={loadingOcr}
            onClick={handleRunOcr}
            className="inline-flex items-center gap-2 border-2 border-[#8E2800] bg-[#8E2800]/10 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8E2800] hover:bg-[#8E2800]/20"
          >
            <FileSearch className="h-4 w-4 text-[#8E2800]" />
            {loadingOcr ? 'Extracting Fields…' : 'Step 1: Run OCR & AI-Assisted Extraction'}
          </button>

          {extracted && (
            <form onSubmit={handleConfirmUpload} className="space-y-4 border-t border-[#DCD8D0] pt-4">
              {ocrSummary && <div className="text-xs text-[#646A72]">{ocrSummary}</div>}
              <OcrScannerVisual document={documents[0]} />
              <div className="text-xs font-semibold text-[#1C2024]">
                Step 2: Confirm or Correct Extracted Fields Before Cross-Verification
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Promoter Name</label>
                  <input
                    value={extracted.promoterName}
                    onChange={(e) => setExtracted({ ...extracted, promoterName: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Survey Number</label>
                  <input
                    value={extracted.surveyNumber}
                    onChange={(e) => setExtracted({ ...extracted, surveyNumber: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Land Extent</label>
                  <input
                    value={extracted.landExtent}
                    onChange={(e) => setExtracted({ ...extracted, landExtent: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#8E2800] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
              >
                {submitting ? 'Verifying & Hashing…' : 'Confirm Fields, Cross-Verify & Save to SHA-256 Ledger'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
