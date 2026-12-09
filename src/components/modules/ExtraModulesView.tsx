import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Download,
  Lock,
  Send,
  Shield,
  Trash2,
  UserCog,
} from 'lucide-react';
import {
  ConsentRecord,
  DocumentRecord,
  GrievanceRecord,
  ProjectRecord,
  RiskAlertRecord,
  UserAccount,
  UserRole,
} from '../../../shared/types';
import { api, DashboardSummary } from '../../utils/api';
import { BlockchainChainVisual } from '../Visuals';
import { PublicPageRoute } from '../PublicPages';

/* ============================================================================
 * AI REGULATORY ASSISTANT
 * ============================================================================ */
export const AiAssistantView: React.FC<{
  project: ProjectRecord;
  user: UserAccount;
}> = ({ project, user }) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<
    { role: 'user' | 'assistant'; text: string; meta?: string }[]
  >([
    {
      role: 'assistant',
      text: `Hello ${user.name}. I can explain Central Act 2016 sections, Tamil Nadu RERA Rules 2017, why Section 3(2)(a) exemption evaluates to "${project.exemption.status}" for ${project.projectName}, or Section 4(2)(l)(D) & TN Rule 5 financial evidence. Informational guidance only — not legal advice.`,
      meta: 'Grounded in Verified Reference DB',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const ask = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await api.askAssistant(q, project.id);
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: res.answer, meta: `Source: ${res.poweredBy}` },
      ]);
    } catch (err: unknown) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI assistant.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-b-2 border-[#1C2024] pb-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
          Integrated AI Regulatory Assistant · Context: {project.projectName} ({user.role})
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
          AI Regulatory & Compliance Assistant
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {[
          'Explain why Section 3(2)(a) applies or exempts this project',
          'What documents are required under TN Rule 3(1)?',
          'Difference between Section 4(2)(l)(D) and TN Rule 5',
          'How do TN Rules 18 and 19 apply to buyer delay interest?',
        ].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            className="border border-[#DCD8D0] bg-[#FFFFFF] px-3 py-1.5 text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800]"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-4 space-y-3">
        <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3.5 text-xs leading-relaxed border ${
                m.role === 'user'
                  ? 'ml-8 bg-[#8E2800]/10 border-[#8E2800] text-[#1C2024]'
                  : 'mr-8 bg-[#FAF8F5] border-[#DCD8D0] text-[#1C2024]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 text-[10px] font-mono text-[#646A72]">
                {m.role === 'assistant' && <Bot className="h-3.5 w-3.5 text-[#8E2800]" />}
                <span className="font-semibold text-[#1C2024]">{m.role === 'user' ? user.name : 'RERA TRACK Assistant'}</span>
                {m.meta && <span>· {m.meta}</span>}
              </div>
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          ))}
          {loading && <div className="text-xs text-[#646A72] font-mono">Consulting verified reference DB…</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          className="flex gap-2 border-t border-[#DCD8D0] pt-3"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about Central Act sections, TN Rules, OCR checks, or financial evidence…"
            className="flex-1 border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            <Send className="h-3.5 w-3.5" /> Ask
          </button>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * BLOCKCHAIN EVIDENCE HISTORY
 * ============================================================================ */
export const BlockchainHistoryView: React.FC<{
  project: ProjectRecord;
  documents: DocumentRecord[];
}> = ({ project, documents }) => (
  <div className="space-y-5">
    <div className="border-b-2 border-[#1C2024] pb-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
        SHA-256 Hash Integrity Ledger · {project.projectName}
      </div>
      <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
        Blockchain Evidence Integrity History
      </h1>
      <p className="mt-1 text-xs text-[#646A72]">
        A matching SHA-256 hash establishes file integrity relative to the previously stored version. It does not prove underlying legal authenticity.
      </p>
    </div>

    <div className="space-y-4">
      {documents.map((doc) => (
        <div key={doc.id} className="space-y-2 border border-[#DCD8D0] bg-[#FFFFFF] p-4">
          <div className="text-xs font-bold text-[#1C2024]">
            {doc.title} <span className="font-mono text-[#8E2800]">({doc.legalReference})</span>
          </div>
          <BlockchainChainVisual document={doc} />
        </div>
      ))}
    </div>
  </div>
);

/* ============================================================================
 * PROFILE, SECURITY & DPDP PRIVACY CENTRE
 * ============================================================================ */
export const PrivacyAndProfileView: React.FC<{
  mode: 'profile' | 'privacy';
  user: UserAccount;
  onUserUpdated: (user: UserAccount) => void;
  onOpenPublicPage: (page: PublicPageRoute) => void;
}> = ({ mode, user, onUserUpdated, onOpenPublicPage }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [twoFa, setTwoFa] = useState(user.twoFactorEnabled);
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [grievances, setGrievances] = useState<GrievanceRecord[]>([]);
  const [grievanceText, setGrievanceText] = useState('');
  const [grievanceCat, setGrievanceCat] = useState('DPDP Correction / Access');
  const [notice, setNotice] = useState<string | null>(null);

  const loadPrivacy = () => {
    api
      .getPrivacyMe()
      .then((res) => {
        setConsents(res.consents);
        setGrievances(res.grievances);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPrivacy();
  }, [user.id]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.updateProfile({ name, phone, twoFactorEnabled: twoFa });
    if (res.user) onUserUpdated(res.user);
    setNotice('Profile & security settings updated.');
  };

  const handleToggleConsent = async (cat: ConsentRecord['category'], choice: boolean) => {
    await api.updateConsent(cat, choice);
    loadPrivacy();
    setNotice(`Consent preference (${cat}) updated and logged.`);
  };

  const handleExportData = async () => {
    const data = await api.exportPersonalData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reratrack_dpdp_export_${user.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeletionRequest = async () => {
    const res = await api.requestDeletion();
    if (res.user) onUserUpdated(res.user);
    setNotice(res.message);
  };

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.submitGrievance({
      name: user.name,
      email: user.email,
      category: grievanceCat,
      description: grievanceText,
    });
    setGrievanceText('');
    loadPrivacy();
    setNotice(`Grievance logged with Case Reference ${res.grievance.caseReference}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            {mode === 'profile' ? 'Account Profile & 2FA' : 'India DPDP Act 2023 & Rules 2025 Privacy Centre'}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            {mode === 'profile' ? 'Profile & Security Controls' : 'Privacy Centre & Consent Ledger'}
          </h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => onOpenPublicPage('privacy')}
            className="border border-[#1C2024] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024]"
          >
            View Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onOpenPublicPage('terms')}
            className="border border-[#1C2024] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024]"
          >
            View Terms
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs font-medium text-[#1B663E]">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {mode === 'profile' ? (
        <form onSubmit={handleSaveProfile} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-4 max-w-2xl text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#646A72] mb-1">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
            </div>
          </div>
          <div className="text-[#646A72]">
            Email: <span className="font-mono font-semibold text-[#1C2024]">{user.email}</span> · Role:{' '}
            <span className="uppercase font-semibold text-[#1C2024]">{user.role}</span>
          </div>
          <label className="flex items-center gap-2 text-[#1C2024]">
            <input
              type="checkbox"
              checked={twoFa}
              onChange={(e) => setTwoFa(e.target.checked)}
              className="accent-[#8E2800]"
            />
            Require Demo OTP 2FA verification on sign-in
          </label>
          <button type="submit" className="bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
            Save Profile & Security
          </button>
        </form>
      ) : (
        <div className="space-y-6 text-xs">
          {/* Consent Controls */}
          <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3">
            <div className="font-display text-lg font-bold text-[#1C2024]">Manage Optional DPDP Consents</div>
            {(['optional_analytics', 'optional_communications'] as const).map((cat) => {
              const rec = consents.find((c) => c.category === cat);
              const active = Boolean(rec?.choice);
              return (
                <div
                  key={cat}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#DCD8D0] bg-[#FAF8F5] px-4 py-3"
                >
                  <div>
                    <div className="font-semibold text-[#1C2024]">
                      {cat === 'optional_analytics'
                        ? 'Optional Prototype Usability Analytics'
                        : 'Optional Regulatory Alert Communications'}
                    </div>
                    <div className="text-[#646A72]">
                      {rec
                        ? `Last updated ${rec.timestamp.slice(0, 16)}${rec.withdrawnAt ? ` (Withdrawn)` : ''}`
                        : 'Not opted in'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleConsent(cat, !active)}
                    className={`px-3 py-1.5 font-mono text-[11px] font-semibold ${
                      active
                        ? 'bg-[#1B663E] text-white'
                        : 'border border-[#1C2024] bg-[#FFFFFF] text-[#1C2024]'
                    }`}
                  >
                    {active ? 'Granted (Withdraw)' : 'Withdrawn / Off (Grant)'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Data Export & Erasure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#DCD8D0] bg-[#FFFFFF] p-5 space-y-2.5">
              <div className="font-display text-lg font-bold text-[#1C2024]">Export Personal Information</div>
              <p className="text-[#646A72]">Download your stored account profile, consent log, and grievance records as JSON.</p>
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FAF8F5] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800]"
              >
                <Download className="h-3.5 w-3.5" /> Download Personal Data JSON
              </button>
            </div>
            <div className="border border-[#DCD8D0] bg-[#FFFFFF] p-5 space-y-2.5">
              <div className="font-display text-lg font-bold text-[#1C2024]">Account Deletion / Erasure Request</div>
              <p className="text-[#646A72]">
                {user.deletionRequestedAt
                  ? `Erasure requested on ${user.deletionRequestedAt.slice(0, 10)}.`
                  : 'Request erasure of your prototype account subject to lawful audit retention.'}
              </p>
              <button
                type="button"
                onClick={handleDeletionRequest}
                className="inline-flex items-center gap-1.5 border border-[#8E2800] bg-[#8E2800]/10 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8E2800]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Request Account Deletion
              </button>
            </div>
          </div>

          {/* Submit Grievance */}
          <form onSubmit={handleSubmitGrievance} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3">
            <div className="font-display text-lg font-bold text-[#1C2024]">Submit DPDP Correction / Privacy Grievance</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={grievanceCat}
                onChange={(e) => setGrievanceCat(e.target.value)}
                className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              >
                <option>DPDP Correction / Access</option>
                <option>Erasure Request Follow-up</option>
                <option>Security Incident Report</option>
              </select>
              <input
                required
                placeholder="Describe correction or grievance..."
                value={grievanceText}
                onChange={(e) => setGrievanceText(e.target.value)}
                className="sm:col-span-2 border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
              />
            </div>
            <button type="submit" className="bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              Submit Grievance
            </button>
            {grievances.length > 0 && (
              <div className="pt-2 space-y-1.5 border-t border-[#DCD8D0]">
                {grievances.map((g) => (
                  <div key={g.id} className="flex justify-between text-[11px]">
                    <span className="text-[#1C2024]">
                      <strong className="font-mono">{g.caseReference}</strong> · {g.category}
                    </span>
                    <span className="font-semibold text-[#1B663E]">{g.status}</span>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * ADMIN MODULE (Strictly Admin Role)
 * ============================================================================ */
export const AdminConsoleView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  onInspectDocument: (doc: DocumentRecord, project: ProjectRecord) => void;
  onRefreshWorkspace: () => void;
}> = ({ user, project, onInspectDocument, onRefreshWorkspace }) => {
  const [data, setData] = useState<{
    users: UserAccount[];
    flaggedDocuments: DocumentRecord[];
    openRisks: RiskAlertRecord[];
    auditLogs: DashboardSummary['recentAuditLogs'];
    grievances: GrievanceRecord[];
    enquiriesCount: number;
    contactMessagesCount: number;
  } | null>(null);
  const [tab, setTab] = useState<'users' | 'reviews' | 'risks' | 'audit'>('reviews');
  const [notice, setNotice] = useState<string | null>(null);

  const loadAdmin = () => {
    api.getAdminOverview().then(setData).catch(() => {});
  };

  useEffect(() => {
    if (user.role === 'admin') loadAdmin();
  }, [user.role]);

  if (user.role !== 'admin') {
    return (
      <div className="border-2 border-[#8E2800] bg-[#FFFFFF] p-8 text-center text-xs space-y-2">
        <Lock className="mx-auto h-7 w-7 text-[#8E2800]" />
        <div className="font-display text-lg font-bold text-[#1C2024]">Administrator Role Required</div>
        <p className="text-[#646A72]">Server-side access control restricts this console to Rathika Priyanka S A (Platform Administrator).</p>
      </div>
    );
  }

  const handleReviewDoc = async (docId: string, decision: 'Passed configured checks' | 'Potential mismatch') => {
    await api.reviewDocument(docId, decision, `Admin decision by ${user.name}`);
    setNotice(`Document ${docId} marked as "${decision}".`);
    loadAdmin();
    onRefreshWorkspace();
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    await api.updateUserRole(userId, role);
    setNotice(`Updated user ${userId} role to ${role}.`);
    loadAdmin();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8E2800] font-semibold">
            Platform Administrator: Rathika Priyanka S A · Academic Prototype Console (Not TNRERA)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Administrator Governance & Review Queue
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: 'reviews' as const, label: `Human Review Queue (${data?.flaggedDocuments.length ?? 0})` },
            { id: 'users' as const, label: `Users & Roles (${data?.users.length ?? 0})` },
            { id: 'risks' as const, label: `Risk Review (${data?.openRisks.length ?? 0})` },
            { id: 'audit' as const, label: 'Audit Logs' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 font-mono text-[11px] whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#1C2024] text-white font-semibold'
                  : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs font-medium text-[#1B663E]">
          {notice}
        </div>
      )}

      {tab === 'reviews' && data && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
                <tr>
                  <th className="px-4 py-2.5">Project / Document</th>
                  <th className="px-4 py-2.5">Legal Ref</th>
                  <th className="px-4 py-2.5">Flagged Outcome</th>
                  <th className="px-4 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD8D0]">
                {data.flaggedDocuments.slice(0, 25).map((doc) => (
                  <tr key={doc.id}>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onInspectDocument(doc, project)}
                        className="font-semibold text-[#1C2024] hover:text-[#8E2800] hover:underline text-left"
                      >
                        {doc.title}
                      </button>
                      <div className="font-mono text-[10px] text-[#646A72]">{doc.projectId}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#646A72]">{doc.legalReference}</td>
                    <td className="px-4 py-3 font-medium text-[#9A6300]">{doc.verificationOutcome}</td>
                    <td className="px-4 py-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewDoc(doc.id, 'Passed configured checks')}
                        className="bg-[#1B663E] px-2.5 py-1 font-mono text-[11px] font-semibold text-white"
                      >
                        Approve Checks
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewDoc(doc.id, 'Potential mismatch')}
                        className="border border-[#8E2800] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#8E2800]"
                      >
                        Confirm Mismatch
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && data && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#DCD8D0] font-mono text-[10px] uppercase tracking-wider text-[#646A72]">
              <tr>
                <th className="px-4 py-2.5">User</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD8D0]">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-[#1C2024]">
                    <UserCog className="inline h-3.5 w-3.5 mr-1.5 text-[#646A72]" />
                    {u.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#646A72]">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="border border-[#DCD8D0] bg-[#FAF8F5] px-2 py-1 text-[#1C2024]"
                    >
                      <option value="builder">builder</option>
                      <option value="buyer">buyer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#1B663E]">{u.verified ? 'Verified' : 'Pending OTP'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'risks' && data && (
        <div className="space-y-2 text-xs">
          {data.openRisks.slice(0, 20).map((r) => (
            <div key={r.id} className="border border-[#DCD8D0] bg-[#FFFFFF] p-3.5 flex justify-between gap-4">
              <div>
                <div className="font-semibold text-[#1C2024]">
                  {r.projectId} — {r.title}
                </div>
                <div className="text-[#646A72]">
                  {r.provision} · {r.evidence}
                </div>
              </div>
              <span className="font-mono font-semibold text-[#8E2800] shrink-0">
                Score {r.score} ({r.severity})
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && data && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-4 space-y-2 text-xs max-h-[450px] overflow-y-auto">
          {data.auditLogs.map((log) => (
            <div key={log.id} className="flex flex-wrap justify-between gap-2 border-b border-[#DCD8D0] pb-2">
              <div>
                <span className="font-mono font-semibold text-[#8E2800]">{log.action}</span>{' '}
                <span className="text-[#1C2024]">{log.details}</span>
              </div>
              <div className="font-mono text-[11px] text-[#646A72]">
                {log.actorName} ({log.actorRole}) · {log.timestamp.slice(0, 19)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * HELP & SUPPORT
 * ============================================================================ */
export const HelpSupportView: React.FC<{
  onOpenPublicPage: (page: PublicPageRoute) => void;
}> = ({ onOpenPublicPage }) => (
  <div className="space-y-5 max-w-3xl text-xs">
    <h1 className="font-display text-3xl font-bold text-[#1C2024] border-b-2 border-[#1C2024] pb-3">
      Help & Academic Prototype Support
    </h1>
    <div className="border border-[#DCD8D0] bg-[#FFFFFF] p-5 space-y-3">
      <div className="flex items-center gap-2 font-display text-lg font-bold text-[#1C2024]">
        <Shield className="h-4 w-4 text-[#8E2800]" /> Recommended End-to-End Evaluation Journey
      </div>
      <p className="text-[#646A72] leading-relaxed">
        1. Search any of the 100 demo properties (e.g., Rathika Developers, NANS Developers, or Houses &lt; 500 sq. ft.) or create a new project in Project Management → 2. Inspect applicable Central Act & TN Rules in Regulatory Intelligence → 3. Click the DEMO PAN card or upload a sample document in Document Management to trigger OCR cross-verification → 4. Inspect Separate Account & TN Rule 5 certificates in Financial Compliance → 5. Review Compliance Monitoring, Risk Intelligence Radar, and export an Academic Prototype Report.
      </p>
    </div>
    <div className="border-2 border-[#1C2024] bg-[#FAF8F5] p-5 space-y-2">
      <div className="font-display text-lg font-bold text-[#1C2024]">Administrator & Creator Details</div>
      <div className="text-[#646A72]">Rathika Priyanka S A · Project Creator / Platform Administrator</div>
      <div className="font-mono font-semibold text-[#1C2024]">rathikapriyanka0206@gmail.com · 66660 99880</div>
      <div className="pt-2 flex gap-4 font-mono">
        <button type="button" onClick={() => onOpenPublicPage('about')} className="underline font-semibold text-[#8E2800]">
          About Page
        </button>
        <button type="button" onClick={() => onOpenPublicPage('contact')} className="underline font-semibold text-[#8E2800]">
          Public Contact Form
        </button>
      </div>
    </div>
  </div>
);
