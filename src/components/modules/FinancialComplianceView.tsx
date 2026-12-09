import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, FileText, Landmark, Plus } from 'lucide-react';
import {
  BuyerPaymentRecord,
  DocumentRecord,
  FinancialAccountRecord,
  FinancialTransaction,
  ProjectRecord,
  UserAccount,
} from '../../../shared/types';
import { api } from '../../utils/api';
import { FinancialFlowVisual } from '../Visuals';

export const FinancialComplianceView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  account: FinancialAccountRecord | null;
  transactions: FinancialTransaction[];
  buyerPayments: BuyerPaymentRecord[];
  documents: DocumentRecord[];
  onInspectDocument: (doc: DocumentRecord, project: ProjectRecord) => void;
  onRefreshWorkspace: () => void;
  onNextModule: () => void;
}> = ({
  user,
  project,
  account,
  transactions,
  buyerPayments,
  documents,
  onInspectDocument,
  onRefreshWorkspace,
  onNextModule,
}) => {
  const [tab, setTab] = useState<'builder' | 'buyer' | 'calculator'>(
    user.role === 'buyer' ? 'buyer' : 'builder'
  );

  // Builder transaction entry
  const [txForm, setTxForm] = useState({
    type: 'Certified Withdrawal' as FinancialTransaction['type'],
    amountInr: 500000,
    reference: `FIN-${project.id}-${Math.floor(100 + Math.random() * 899)}`,
    supportingCertificate: 'CA & Engineer Certificate Batch (TN Rule 5)',
    description: 'Superstructure concrete and steel payment tranche',
    markCaVerified: true,
  });
  const [txNotice, setTxNotice] = useState<string | null>(null);
  const [txErr, setTxErr] = useState<string | null>(null);

  // Buyer payment receipt entry
  const [payForm, setPayForm] = useState({
    unitNumber: project.blocks > 1 ? 'B2-402' : 'U-102',
    installmentTitle: 'Finishing & MEP Milestone Demand',
    amountDueInr: 450000,
    amountPaidInr: 450000,
    receiptNumber: `RCP-${project.id}-NEW`,
    demandLetterRef: `DL-${project.id}-NEW`,
  });
  const [payNotice, setPayNotice] = useState<string | null>(null);

  // Indicative Interest & Refund Calculator (Sec 18 & TN Rules 18-19)
  const [calcInput, setCalcInput] = useState({
    principalPaidInr: 2500000,
    sbiMclrPercent: 8.85,
    delayMonths: 6,
    scenario: 'Continue with Delay Interest (Sec 18(1) Proviso)' as
      | 'Continue with Delay Interest (Sec 18(1) Proviso)'
      | 'Withdraw & Claim Refund + Interest (Sec 18(1))',
  });

  const indicativeCalc = useMemo(() => {
    const annualRate = calcInput.sbiMclrPercent + 2.0; // TN Rule 18: SBI MCLR + 2%
    const monthlyRate = annualRate / 100 / 12;
    const interest = Math.round(calcInput.principalPaidInr * monthlyRate * calcInput.delayMonths);
    const totalRefundWithInterest =
      calcInput.scenario.includes('Refund') ? calcInput.principalPaidInr + interest : interest;
    return { annualRate, interest, totalRefundWithInterest };
  }, [calcInput]);

  const financialDocs = documents.filter((d) => d.domainCategory === 'Financial Document');

  const handleRecordTx = async (e: React.FormEvent) => {
    e.preventDefault();
    setTxNotice(null);
    setTxErr(null);
    try {
      await api.recordFinancialEntry({
        projectId: project.id,
        type: txForm.type,
        amountInr: txForm.amountInr,
        reference: txForm.reference,
        supportingCertificate: txForm.supportingCertificate,
        description: txForm.description,
        certUpdates: txForm.markCaVerified
          ? { engineerCertStatus: 'Verified', architectCertStatus: 'Verified', caCertStatus: 'Verified' }
          : undefined,
      });
      setTxNotice('Financial evidence recorded and compliance check updated.');
      onRefreshWorkspace();
    } catch (error: unknown) {
      setTxErr(error instanceof Error ? error.message : 'Unable to save financial entry');
    }
  };

  const handleRecordBuyerPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayNotice(null);
    await api.recordBuyerPayment({
      projectId: project.id,
      ...payForm,
    });
    setPayNotice('Payment receipt logged and reconciled in Buyer Register.');
    onRefreshWorkspace();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 4 · Central Act Sec 4(2)(l)(D), Sec 13, 18, 19 · TN Rules 5, 18, 19
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Financial Compliance Centre — {project.projectName}
          </h1>
        </div>
        <button
          type="button"
          onClick={onNextModule}
          className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
        >
          Next: Compliance Monitoring <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="border border-[#1C2024] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#646A72]">
        <strong className="text-[#1C2024]">Scope Clarification:</strong> RERA TRACK organises financial evidence only. It is not a bank, escrow custodian, wallet, or payment processor, and never stores bank/payment credentials.
      </div>

      {/* Mode tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCD8D0] pb-3 text-xs">
        {user.role !== 'buyer' && (
          <button
            type="button"
            onClick={() => setTab('builder')}
            className={`px-3.5 py-2 font-mono text-[11px] font-semibold ${
              tab === 'builder'
                ? 'bg-[#1C2024] text-white'
                : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
            }`}
          >
            A. Builder Separate Account & Rule 5 Certificates
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('buyer')}
          className={`px-3.5 py-2 font-mono text-[11px] font-semibold ${
            tab === 'buyer'
              ? 'bg-[#1C2024] text-white'
              : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
          }`}
        >
          B. Buyer Payment Schedule & Reconciliation
        </button>
        <button
          type="button"
          onClick={() => setTab('calculator')}
          className={`px-3.5 py-2 font-mono text-[11px] font-semibold ${
            tab === 'calculator'
              ? 'bg-[#1C2024] text-white'
              : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
          }`}
        >
          C. Indicative Interest & Refund Calculator (Sec 18 / TN Rules 18–19)
        </button>
      </div>

      {tab === 'builder' && user.role !== 'buyer' && account && (
        <div className="space-y-6">
          <FinancialFlowVisual account={account} />

          <div className="grid grid-cols-1 sm:grid-cols-4 border border-[#1C2024] bg-[#FFFFFF] divide-y sm:divide-y-0 sm:divide-x divide-[#DCD8D0] text-xs">
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Designated Account (Masked)</div>
              <div className="mt-1 font-mono font-bold text-[#1C2024]">{account.maskedAccountNumber}</div>
              <div className="text-[11px] text-[#646A72]">{account.bankName}</div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Engineer Certificate (Rule 5)</div>
              <div className={`mt-1 font-semibold ${account.engineerCertStatus === 'Verified' ? 'text-[#1B663E]' : 'text-[#9A6300]'}`}>
                {account.engineerCertStatus}
              </div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Architect Certificate (Rule 5)</div>
              <div className={`mt-1 font-semibold ${account.architectCertStatus === 'Verified' ? 'text-[#1B663E]' : 'text-[#9A6300]'}`}>
                {account.architectCertStatus}
              </div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">CA Certificate (Rule 5)</div>
              <div className={`mt-1 font-semibold ${account.caCertStatus === 'Verified' ? 'text-[#1B663E]' : 'text-[#9A6300]'}`}>
                {account.caCertStatus}
              </div>
            </div>
          </div>

          {/* Clickable Financial Documents */}
          <div className="border border-[#DCD8D0] bg-[#FFFFFF] p-4 space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024]">
              Supporting Financial Documents & Rule 5 Certificates (Click to preview)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {financialDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onInspectDocument(doc, project)}
                  className="flex items-start gap-2 border border-[#DCD8D0] bg-[#FAF8F5] p-3 text-left hover:border-[#1C2024]"
                >
                  <FileText className="h-4 w-4 text-[#8E2800] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1C2024] truncate">{doc.documentType}</div>
                    <div className="text-[10px] font-mono text-[#646A72]">{doc.legalReference}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Add Entry Form */}
          <form onSubmit={handleRecordTx} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#1C2024]">
              <Landmark className="h-4 w-4 text-[#8E2800]" /> Record Deposit / Withdrawal / Expenditure Evidence
            </div>
            {txNotice && <div className="font-medium text-[#1B663E]">{txNotice}</div>}
            {txErr && <div className="font-medium text-[#8E2800]">{txErr}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Entry Type</label>
                <select
                  value={txForm.type}
                  onChange={(e) => setTxForm({ ...txForm, type: e.target.value as FinancialTransaction['type'] })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                >
                  <option value="Collection (70% Pool)">Collection (70% Pool · Sec 4(2)(l)(D))</option>
                  <option value="Collection (30% Operating)">Collection (30% Operating)</option>
                  <option value="Certified Withdrawal">Certified Withdrawal (TN Rule 5)</option>
                  <option value="Construction Expenditure">Construction Expenditure</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Amount (INR ₹)</label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={txForm.amountInr}
                  onChange={(e) => setTxForm({ ...txForm, amountInr: Number(e.target.value) })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Voucher / Reference</label>
                <input
                  required
                  value={txForm.reference}
                  onChange={(e) => setTxForm({ ...txForm, reference: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Certificate Reference</label>
                <input
                  value={txForm.supportingCertificate}
                  onChange={(e) => setTxForm({ ...txForm, supportingCertificate: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-[#646A72]">
                <input
                  type="checkbox"
                  checked={txForm.markCaVerified}
                  onChange={(e) => setTxForm({ ...txForm, markCaVerified: e.target.checked })}
                  className="accent-[#8E2800]"
                />
                Attach Verified Engineer, Architect & CA Certificate Status (TN Rule 5)
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
              >
                <Plus className="h-3.5 w-3.5" /> Record Financial Evidence
              </button>
            </div>
          </form>

          {/* Ledger Table */}
          <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
            <div className="border-b border-[#DCD8D0] bg-[#FAF8F5] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1C2024]">
              Project Financial Evidence Ledger
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Reference</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8D0]">
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-2.5 font-mono text-[#646A72]">{t.date}</td>
                      <td className="px-4 py-2.5 font-medium text-[#1C2024]">{t.type}</td>
                      <td className="px-4 py-2.5 font-mono text-[#646A72]">{t.reference}</td>
                      <td className="px-4 py-2.5 text-[#646A72]">{t.description}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#1C2024]">
                        ₹{t.amountInr.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'buyer' && (
        <div className="space-y-5">
          <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
            <div className="border-b border-[#DCD8D0] bg-[#FAF8F5] px-4 py-3 font-display text-lg font-bold text-[#1C2024]">
              Allottee Payment Schedule & Receipt Reconciliation (Sec 13 & Sec 19)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
                  <tr>
                    <th className="px-4 py-2.5">Unit</th>
                    <th className="px-4 py-2.5">Milestone Installment</th>
                    <th className="px-4 py-2.5">Receipt / Demand Ref</th>
                    <th className="px-4 py-2.5 text-right">Due (₹)</th>
                    <th className="px-4 py-2.5 text-right">Paid (₹)</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8D0]">
                  {buyerPayments.map((bp) => (
                    <tr key={bp.id}>
                      <td className="px-4 py-2.5 font-mono font-semibold text-[#1C2024]">{bp.unitNumber}</td>
                      <td className="px-4 py-2.5 text-[#1C2024]">{bp.installmentTitle}</td>
                      <td className="px-4 py-2.5 font-mono text-[#646A72]">
                        {bp.receiptNumber || 'Pending'} / {bp.demandLetterRef || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#1C2024]">
                        ₹{bp.amountDueInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#1C2024]">
                        ₹{bp.amountPaidInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`font-semibold ${
                            bp.reconciliationStatus === 'Reconciled' ? 'text-[#1B663E]' : 'text-[#9A6300]'
                          }`}
                        >
                          {bp.reconciliationStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={handleRecordBuyerPayment} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3 text-xs">
            <div className="font-display text-lg font-bold text-[#1C2024]">Log Buyer Payment & Receipt Evidence</div>
            {payNotice && (
              <div className="text-[#1B663E] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> {payNotice}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Unit No."
                value={payForm.unitNumber}
                onChange={(e) => setPayForm({ ...payForm, unitNumber: e.target.value })}
                className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
              <input
                required
                placeholder="Installment Title"
                value={payForm.installmentTitle}
                onChange={(e) => setPayForm({ ...payForm, installmentTitle: e.target.value })}
                className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
              <input
                type="number"
                required
                placeholder="Paid INR"
                value={payForm.amountPaidInr}
                onChange={(e) => setPayForm({ ...payForm, amountPaidInr: Number(e.target.value) })}
                className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
              <input
                required
                placeholder="Receipt Number"
                value={payForm.receiptNumber}
                onChange={(e) => setPayForm({ ...payForm, receiptNumber: e.target.value })}
                className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
            </div>
            <button type="submit" className="bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              Add Receipt & Reconcile
            </button>
          </form>
        </div>
      )}

      {tab === 'calculator' && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#DCD8D0] pb-3">
            <div className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2024]">
              <Calculator className="h-5 w-5 text-[#8E2800]" />
              Indicative Interest & Refund Estimator (Sec 18 · TN Rules 18 & 19)
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#9A6300]">
              Indicative calculation — verify applicable legal circumstances.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Total Amount Paid by Allottee (₹)</label>
              <input
                type="number"
                min={0}
                value={calcInput.principalPaidInr}
                onChange={(e) => setCalcInput({ ...calcInput, principalPaidInr: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">SBI Highest MCLR Input (% p.a.)</label>
              <input
                type="number"
                step="0.05"
                value={calcInput.sbiMclrPercent}
                onChange={(e) => setCalcInput({ ...calcInput, sbiMclrPercent: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Delay Period (Months)</label>
              <input
                type="number"
                min={0}
                value={calcInput.delayMonths}
                onChange={(e) => setCalcInput({ ...calcInput, delayMonths: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Scenario Basis</label>
              <select
                value={calcInput.scenario}
                onChange={(e) => setCalcInput({ ...calcInput, scenario: e.target.value as typeof calcInput.scenario })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              >
                <option>Continue with Delay Interest (Sec 18(1) Proviso)</option>
                <option>Withdraw & Claim Refund + Interest (Sec 18(1))</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#DCD8D0] pt-4">
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">TN Rule 18 Rate (SBI MCLR + 2%)</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1C2024]">
                {indicativeCalc.annualRate.toFixed(2)}% p.a.
              </div>
            </div>
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">Indicative Simple Interest</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#9A6300]">
                ₹{indicativeCalc.interest.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4">
              <div className="font-mono text-[10px] uppercase text-[#646A72]">
                {calcInput.scenario.includes('Refund') ? 'Indicative Principal + Interest' : 'Indicative Delay Interest Payable'}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1B663E]">
                ₹{indicativeCalc.totalRefundWithInterest.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#646A72]">
            Assumptions: Simple annualised interest computed on user-supplied principal using SBI MCLR + 2% under TN Rule 18. Refunds under TN Rule 19 depend on the specific legal circumstances, agreement milestones, and Authority orders—refund timelines are not automatic without legal verification.
          </p>
        </div>
      )}
    </div>
  );
};
