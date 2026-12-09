import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSearch,
  Lock,
  Mail,
  Phone,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { api, DashboardSummary } from '../utils/api';

export type PublicPageRoute =
  | 'home'
  | 'about'
  | 'features'
  | 'contact'
  | 'privacy'
  | 'terms';

interface PublicShellProps {
  activePage: PublicPageRoute;
  onNavigate: (page: PublicPageRoute) => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onExploreDirectory: () => void;
  summary: DashboardSummary | null;
}

export const PublicTopBar: React.FC<{
  activePage: PublicPageRoute;
  onNavigate: (page: PublicPageRoute) => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}> = ({ activePage, onNavigate, onOpenAuth }) => (
  <header className="sticky top-0 z-30 border-b-2 border-[#1C2024] bg-[#F7F5F0]/95 backdrop-blur-md">
    <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto] md:grid-cols-[280px_1fr_auto] items-center gap-4 px-5 sm:px-10 h-20">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="font-display text-2xl sm:text-[1.9rem] font-bold tracking-tight text-[#1C2024] uppercase flex items-baseline gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span>RERA TRACK</span>
        <span className="font-mono text-[10px] tracking-[0.15em] text-[#8E2800] font-semibold">
          [REGTECH-TN]
        </span>
      </button>

      <nav className="hidden md:flex items-center justify-center gap-8">
        {[
          { id: 'home' as const, label: 'Overview' },
          { id: 'features' as const, label: 'Framework' },
          { id: 'about' as const, label: 'About' },
          { id: 'privacy' as const, label: 'Privacy' },
          { id: 'contact' as const, label: 'Contact' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`font-mono text-[11px] uppercase tracking-[0.12em] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === item.id
                ? 'text-[#8E2800] font-semibold border-b-2 border-[#8E2800]'
                : 'text-[#646A72] hover:text-[#1C2024]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={() => onOpenAuth('signin')}
          className="bg-[#1C2024] text-white border border-[#1C2024] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] px-5 py-2.5 transition-colors hover:bg-[#8E2800] hover:border-[#8E2800] whitespace-nowrap cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </div>
  </header>
);

export const PublicFooter: React.FC<{
  onNavigate: (page: PublicPageRoute) => void;
}> = ({ onNavigate }) => (
  <footer className="border-t-2 border-[#1C2024] bg-[#EFECE6] py-8 px-5 sm:px-10 text-xs text-[#646A72]">
    <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
      <div className="space-y-1">
        <div className="font-display text-lg font-bold text-[#1C2024]">
          RERA TRACK — Tamil Nadu Real Estate Regulatory Compliance & Financial Monitoring Prototype
        </div>
        <p className="max-w-3xl">
          Independent final-year B.Com Financial Technology academic prototype. Not affiliated with, authorised by, or operated by TNRERA or any government authority.
        </p>
        <p>
          Project Creator & Platform Administrator:{' '}
          <strong className="text-[#1C2024]">Rathika Priyanka S A</strong>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-6 shrink-0">
        {[
          { id: 'about' as const, label: 'About' },
          { id: 'features' as const, label: 'Framework' },
          { id: 'privacy' as const, label: 'Privacy Policy' },
          { id: 'terms' as const, label: 'Terms & Conditions' },
          { id: 'contact' as const, label: 'Contact' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#1C2024] hover:text-[#8E2800] cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  </footer>
);

export const PublicPages: React.FC<PublicShellProps> = ({
  activePage,
  onNavigate,
  onOpenAuth,
  onExploreDirectory,
  summary,
}) => {
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSentId, setContactSentId] = useState<string | null>(null);
  const [contactErr, setContactErr] = useState<string | null>(null);

  const [grievanceForm, setGrievanceForm] = useState({
    name: '',
    email: '',
    category: 'DPDP Data Access / Correction',
    description: '',
  });
  const [grievanceRef, setGrievanceRef] = useState<string | null>(null);
  const [grievanceErr, setGrievanceErr] = useState<string | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactErr(null);
    try {
      const res = await api.submitContact(contactForm);
      setContactSentId(res.confirmationId);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err: unknown) {
      setContactErr(err instanceof Error ? err.message : 'Unable to send message');
    }
  };

  const handleGrievanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGrievanceErr(null);
    try {
      const res = await api.submitGrievance(grievanceForm);
      setGrievanceRef(res.grievance.caseReference);
      setGrievanceForm({
        name: '',
        email: '',
        category: 'DPDP Data Access / Correction',
        description: '',
      });
    } catch (err: unknown) {
      setGrievanceErr(err instanceof Error ? err.message : 'Failed to log grievance');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C2024]">
      <PublicTopBar activePage={activePage} onNavigate={onNavigate} onOpenAuth={onOpenAuth} />

      <main className="flex-1">
        {activePage === 'home' && (
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 py-8 sm:py-10 space-y-8">
            {/* Broad Ledger Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-[1fr_440px] border border-[#DCD8D0] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="p-7 sm:p-12 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#DCD8D0]">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E2800] flex items-center gap-3 mb-5">
                    <span className="inline-block w-6 h-px bg-[#8E2800]" />
                    Academic RegTech &amp; FinTech Prototype · Tamil Nadu Real Estate
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] leading-[0.96] font-semibold tracking-[-0.03em] text-[#1C2024] mb-6">
                    Structured Regulatory Intelligence &amp; Financial Evidence Monitoring
                  </h1>
                  <p className="text-[15px] sm:text-base leading-[1.7] text-[#646A72] max-w-2xl mb-8">
                    RERA TRACK organises Central Act 2016 and Tamil Nadu RERA Rules 2017 obligations, verifies supporting property dossiers via OCR cross-checks, tracks Section 4(2)(l)(D) separate accounts, and maps compliance risks across 100 demo property profiles.
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-4 mb-5">
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="bg-[#8E2800] text-white border border-[#8E2800] px-7 py-3.5 font-mono text-xs font-semibold tracking-wider inline-flex items-center gap-3 hover:bg-[#6E1F00] transition-colors cursor-pointer"
                    >
                      Create Account / Enter Workspace
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onExploreDirectory}
                      className="bg-transparent text-[#1C2024] border border-[#1C2024] px-7 py-3.5 font-mono text-xs font-semibold tracking-wider hover:bg-[#1C2024] hover:text-white transition-colors cursor-pointer"
                    >
                      Search 100 Demo Properties
                    </button>
                  </div>
                  <div className="font-mono text-[11px] text-[#8C929A] tracking-wide">
                    Prototype disclaimer: RERA TRACK is an academic platform and not an official TNRERA portal.
                  </div>
                </div>
              </div>

              {/* Gazette Dossier Side Card */}
              <div className="bg-[#F3EFEA] p-8 sm:p-10 flex flex-col justify-between">
                <div className="font-mono text-[10px] border border-[#8E2800] text-[#8E2800] px-2.5 py-1 inline-block uppercase tracking-[0.15em] self-start">
                  ARCHIVE REF: TN/STAT/016
                </div>

                <div className="my-7 border border-dashed border-[#DCD8D0] bg-[#FAF8F5] px-5 py-9 text-center">
                  <div className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#1C2024] mb-1.5">
                    Tamil Nadu Compliance Workstation
                  </div>
                  <div className="font-mono text-xs text-[#646A72] leading-relaxed">
                    Central Act 2016 · TN Rules 2017
                    <br />
                    Sec 3(2)(a) Threshold Engine
                  </div>
                </div>

                <div className="border-t border-[#DCD8D0] pt-4 flex items-baseline justify-between gap-3 font-mono">
                  <span className="text-[11px] text-[#646A72] uppercase tracking-[0.1em]">
                    INDEX STATUS
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[#1B663E] tabular-nums">
                    {summary?.totalProjects ?? 100} Demo Profiles Indexed
                  </span>
                </div>
              </div>
            </section>

            {/* 4-Panel Architectural Ledger Metrics Bar */}
            <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#1C2024] bg-white">
              <div className="p-5 sm:p-7 border-b lg:border-b-0 border-r border-[#1C2024]">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#646A72] mb-2">
                  Indexed Demo Properties
                </div>
                <div className="font-display text-4xl sm:text-5xl font-semibold leading-none text-[#1C2024] tabular-nums">
                  {summary?.totalProjects ?? 100}
                </div>
              </div>
              <div className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#1C2024]">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#646A72] mb-2">
                  Verified Checks Logged
                </div>
                <div className="font-display text-4xl sm:text-5xl font-semibold leading-none text-[#1B663E] tabular-nums">
                  {summary?.completedChecks ?? 427}
                </div>
              </div>
              <div className="p-5 sm:p-7 border-r border-[#1C2024]">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#646A72] mb-2">
                  Active Risk Signals
                </div>
                <div className="font-display text-4xl sm:text-5xl font-semibold leading-none text-[#8E2800] tabular-nums">
                  {summary?.activeRiskAlerts ?? 66}
                </div>
              </div>
              <div className="p-5 sm:p-7">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#646A72] mb-2">
                  Separate Accounts Monitored
                </div>
                <div className="font-display text-4xl sm:text-5xl font-semibold leading-none text-[#1C2024] tabular-nums">
                  {summary?.totalFinancialAccounts ?? 100}
                </div>
              </div>
            </section>

            {/* Four Platform Foundations Box */}
            <section className="border border-[#DCD8D0] bg-white p-6 sm:p-10">
              <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-4 border-b border-[#DCD8D0] pb-4 mb-7">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1C2024]">
                  Four Platform Foundations
                </h2>
                <p className="text-sm text-[#646A72] max-w-xl">
                  Every workflow inside RERA TRACK connects project metadata to statutory evidence and financial discipline.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    title: '01. Transparency',
                    code: 'SEC 11',
                    desc: 'Section 11 quarterly disclosures and TN Rule 17 publication references alongside open property & approval inspection.',
                    icon: FileSearch,
                  },
                  {
                    title: '02. Accountability',
                    code: 'SHA-256',
                    desc: 'Role-separated promoter, buyer, and admin workflows with SHA-256 evidence hashes and immutable audit trails.',
                    icon: UserCheck,
                  },
                  {
                    title: '03. Financial Discipline',
                    code: 'TN RULE 5',
                    desc: 'Monitoring Section 4(2)(l)(D) 70% separate accounts and TN Rule 5 Engineer, Architect, and CA certificates.',
                    icon: Scale,
                  },
                  {
                    title: '04. Consumer Protection',
                    code: 'SEC 18',
                    desc: 'Allottee payment reconciliation, Section 18 indicative delay calculations, and DPDP privacy safeguards.',
                    icon: ShieldCheck,
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col justify-between p-5 bg-[#FAF8F5] border border-[#DCD8D0] min-h-[195px]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <item.icon className="h-5 w-5 text-[#8E2800]" />
                      <span className="font-mono text-[10px] tracking-wider text-[#646A72]">
                        {item.code}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C2024] mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#646A72]">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activePage === 'about' && (
          <section className="mx-auto max-w-4xl px-6 py-12 space-y-8">
            <div className="border-b border-[#DCD8D0] pb-5 space-y-3">
              <div className="font-mono text-xs uppercase tracking-widest text-[#8E2800]">
                Academic Prototype Overview
              </div>
              <h1 className="font-display text-4xl font-bold text-[#1C2024]">About RERA TRACK</h1>
              <p className="text-sm leading-relaxed text-[#646A72]">
                RERA TRACK (Tamil Nadu Real Estate Regulatory Compliance and Financial Monitoring Platform) is an academic final-year B.Com Financial Technology project demonstrating how RegTech and FinTech workflows improve regulatory information organisation, OCR document verification, compliance tracking, and financial evidence monitoring across Tamil Nadu’s real-estate sector.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-[#DCD8D0] bg-white p-6 space-y-2">
                <h2 className="font-display text-xl font-bold text-[#1C2024]">Domain & Legal Scope</h2>
                <p className="text-xs text-[#646A72] leading-relaxed">
                  Bridges Real Estate, RegTech, and FinTech using the Real Estate (Regulation and Development) Act, 2016 and the Tamil Nadu Real Estate (Regulation and Development) Rules, 2017. RERA TRACK is an independent academic prototype and does not represent TNRERA or process payments.
                </p>
              </div>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-6 space-y-2">
                <h2 className="font-display text-xl font-bold text-[#1C2024]">
                  Project Creator & Platform Administrator
                </h2>
                <div className="text-sm font-semibold text-[#1C2024]">Rathika Priyanka S A</div>
                <div className="text-xs text-[#646A72]">
                  Role: Project Creator / Platform Administrator (Academic Prototype)
                </div>
                <div className="pt-2 space-y-1 text-xs font-mono text-[#1C2024]">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#8E2800]" /> rathikapriyanka0206@gmail.com
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#8E2800]" /> 66660 99880
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-[#DCD8D0] bg-white p-6 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#1C2024]">Eight Connected Modules</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#646A72]">
                <div>1. Project Management & Lifecycle Blueprint</div>
                <div>2. Regulatory Intelligence & Section 3(2)(a) Exemption Check</div>
                <div>3. Document Management, OCR & SHA-256 Integrity</div>
                <div>4. Financial Compliance Centre (70% Pool & Buyer Ledger)</div>
                <div>5. Compliance Monitoring & Reverification</div>
                <div>6. Risk Intelligence Radar & Corrective Actions</div>
                <div>7. Regulatory Disclosures (Sec 11 / Rule 17) & Reports</div>
                <div>8. Property Search Directory (100 Demo Profiles)</div>
              </div>
            </div>
          </section>
        )}

        {activePage === 'features' && (
          <section className="mx-auto max-w-5xl px-6 py-12 space-y-8">
            <div className="border-b border-[#DCD8D0] pb-5">
              <div className="font-mono text-xs uppercase tracking-widest text-[#8E2800]">
                Central Act 2016 & Tamil Nadu Rules 2017
              </div>
              <h1 className="mt-1 font-display text-4xl font-bold text-[#1C2024]">
                Features & Legal Framework
              </h1>
              <p className="mt-2 text-sm text-[#646A72]">
                RERA TRACK strictly separates statutory Central Act provisions from Tamil Nadu subordinate rules and evaluates project facts before surfacing checklists.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="border border-[#DCD8D0] bg-white p-6 space-y-2.5">
                <Building2 className="h-5 w-5 text-[#8E2800]" />
                <h2 className="font-display text-xl font-bold text-[#1C2024]">
                  Section 3(2)(a) Threshold Precision
                </h2>
                <p className="text-[#646A72] leading-relaxed">
                  Distinguishes the statutory 500 square metres land area (~5,382 sq. ft.) and 8-apartment ceiling across all phases from built-up square footage, evaluating phased developments carefully before classifying exemption status.
                </p>
              </div>
              <div className="border border-[#DCD8D0] bg-white p-6 space-y-2.5">
                <Lock className="h-5 w-5 text-[#1B663E]" />
                <h2 className="font-display text-xl font-bold text-[#1C2024]">
                  TN Rule 3 & Section 4(2)(l)(D) Separation
                </h2>
                <p className="text-[#646A72] leading-relaxed">
                  Maps TN Rule 3(1)(a)–(i) pre-registration documents, attributes the 70% separate bank account deposit rule to Central Act Section 4(2)(l)(D), and tracks Engineer, Architect, and CA withdrawal certifications under TN Rule 5.
                </p>
              </div>
            </div>
          </section>
        )}

        {activePage === 'contact' && (
          <section className="mx-auto max-w-4xl px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h1 className="font-display text-4xl font-bold text-[#1C2024]">
                Contact Platform Administrator
              </h1>
              <p className="text-sm text-[#646A72]">
                Reach out regarding this academic B.Com FinTech prototype, demonstration data, or DPDP privacy enquiries.
              </p>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-5 space-y-2 text-xs">
                <div className="font-display text-lg font-bold text-[#1C2024]">Rathika Priyanka S A</div>
                <div className="text-[#646A72]">Project Creator / Platform Administrator</div>
                <div className="pt-2 font-mono text-[#1C2024]">Email: rathikapriyanka0206@gmail.com</div>
                <div className="font-mono text-[#1C2024]">Phone: 66660 99880</div>
                <p className="pt-2 text-[11px] text-[#646A72]">
                  Note: The administrator is the creator of this academic prototype, not a TNRERA officer.
                </p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="border border-[#DCD8D0] bg-white p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1C2024]">Send a Message</h2>
              {contactSentId && (
                <div className="border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs text-[#1B663E]">
                  Message recorded securely (Confirmation ID: {contactSentId}). Submitted messages are never exposed publicly.
                </div>
              )}
              {contactErr && (
                <div className="border border-[#8E2800] bg-[#8E2800]/10 p-3 text-xs text-[#8E2800]">
                  {contactErr}
                </div>
              )}
              <div>
                <label className="block text-xs text-[#646A72] mb-1">Your Name</label>
                <input
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024] focus:border-[#8E2800] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#646A72] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024] focus:border-[#8E2800] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#646A72] mb-1">Subject</label>
                <input
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024] focus:border-[#8E2800] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#646A72] mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024] focus:border-[#8E2800] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00]"
              >
                Submit Enquiry
              </button>
            </form>
          </section>
        )}

        {activePage === 'privacy' && (
          <section className="mx-auto max-w-4xl px-6 py-12 space-y-6 text-xs leading-relaxed text-[#646A72]">
            <div className="border-b border-[#DCD8D0] pb-4">
              <div className="font-mono text-[#8E2800]">Effective Date: 09 Dec 2026 · Version DPDP-Proto-v1.0</div>
              <h1 className="mt-1 font-display text-4xl font-bold text-[#1C2024]">
                RERA TRACK — Privacy Policy and Personal Data Protection Notice
              </h1>
            </div>

            <div className="border border-[#9A6300] bg-[#FAF8F5] p-4 text-[#1C2024]">
              <strong>Legal Commencement & Prototype Accuracy Notice:</strong> RERA TRACK aligns its privacy-by-design controls with the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025. Because the DPDP Act and Rules follow phased commencement via Government of India / MeitY notifications, not every statutory provision may be simultaneously operative; always consult official MeitY commencement notifications before relying on specific statutory timelines. This academic prototype does not claim formal statutory certification, Consent Manager registration, or appointment of a statutory Data Protection Officer.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ['A. About RERA TRACK', 'Academic RegTech and FinTech prototype helping stakeholders organise Tamil Nadu real-estate regulatory evidence and financial monitoring records.'],
                ['B. Platform Operator', 'Project Creator & Platform Administrator: Rathika Priyanka S A (rathikapriyanka0206@gmail.com | 66660 99880). Not affiliated with TNRERA.'],
                ['C. Categories of Data Collected', 'Name, email, phone number, role selection, project details, uploaded documents, user-entered payment records, OCR verification results, audit logs, and support/grievance submissions.'],
                ['D. Purpose of Processing', 'Account creation, OTP/password authentication, role-based access control, rule identification, OCR cross-verification, compliance & financial evidence monitoring, risk alerts, and report exports.'],
                ['E. Consent & User Notice', 'Required Terms and Privacy Notice acknowledgements are separate from optional analytics or communications checkboxes (never pre-ticked).'],
                ['F. Data Storage & Security', 'Server-side scrypt password hashing, HMAC-signed Bearer sessions kept in memory, role-based route authorization, file type/size checks, and append-only audit logs.'],
                ['G. Data Sharing', 'Processed strictly within the prototype host and configured server-side AI/OCR provider when triggered by user action. Never sold and never automatically transmitted to TNRERA.'],
                ['H. Data Retention & Deletion', 'Retained only for prototype demonstration purposes or until a deletion/erasure request is submitted via Privacy Centre or below.'],
                ['I. User Rights & Requests', 'Users may view, export (JSON), correct profile data, withdraw optional consent, request erasure, or lodge a grievance below.'],
                ['J. Children’s Data', 'Designed exclusively for adult users (18+). No personal data of minors is knowingly collected.'],
                ['K. Cookies & Analytics', 'Uses in-memory Bearer authentication without third-party advertising trackers or fabricated analytics cookies.'],
                ['L. Security Incidents & M. Policy Changes', 'Suspected incidents may be reported via the grievance channel below. Revision dates appear at the top of this notice.'],
              ].map(([title, body]) => (
                <div key={title} className="border border-[#DCD8D0] bg-white p-4 space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-[#1C2024]">{title}</h2>
                  <p>{body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleGrievanceSubmit} className="border border-[#DCD8D0] bg-white p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1C2024]">
                N. Contact & DPDP Grievance Redressal Form
              </h2>
              <p>
                Administrator Contact: rathikapriyanka0206@gmail.com · 66660 99880. Submit any data access, correction, erasure, or privacy grievance below to receive a case reference number.
              </p>
              {grievanceRef && (
                <div className="border border-[#1B663E] bg-[#1B663E]/10 p-3 text-[#1B663E]">
                  <CheckCircle2 className="inline h-4 w-4 mr-1.5" />
                  Grievance recorded. Case Reference Number: <strong className="font-mono">{grievanceRef}</strong>
                </div>
              )}
              {grievanceErr && (
                <div className="border border-[#8E2800] bg-[#8E2800]/10 p-3 text-[#8E2800]">{grievanceErr}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Full Name"
                  value={grievanceForm.name}
                  onChange={(e) => setGrievanceForm({ ...grievanceForm, name: e.target.value })}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={grievanceForm.email}
                  onChange={(e) => setGrievanceForm({ ...grievanceForm, email: e.target.value })}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                />
                <select
                  value={grievanceForm.category}
                  onChange={(e) => setGrievanceForm({ ...grievanceForm, category: e.target.value })}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                >
                  <option>DPDP Data Access / Correction</option>
                  <option>Consent Withdrawal / Erasure</option>
                  <option>Security Incident Report</option>
                  <option>General Privacy Grievance</option>
                </select>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Describe your privacy request or grievance..."
                value={grievanceForm.description}
                onChange={(e) => setGrievanceForm({ ...grievanceForm, description: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
              />
              <button
                type="submit"
                className="bg-[#8E2800] px-5 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00]"
              >
                Submit Grievance & Generate Case ID
              </button>
            </form>
          </section>
        )}

        {activePage === 'terms' && (
          <section className="mx-auto max-w-4xl px-6 py-12 space-y-6 text-xs leading-relaxed text-[#646A72]">
            <h1 className="font-display text-4xl font-bold text-[#1C2024]">Terms and Conditions</h1>
            <div className="border border-[#8E2800] bg-[#8E2800]/10 p-4 text-[#1C2024] font-medium">
              RERA TRACK is an independent academic prototype. It is not affiliated with, authorised by or operated by the Tamil Nadu Real Estate Regulatory Authority or any government department.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                '1. Acceptance of Terms — Using this academic prototype constitutes acceptance of these Terms.',
                '2. Platform Purpose — Educational organisation of RERA compliance workflows, documents, and financial evidence.',
                '3. Academic Prototype Disclaimer — All sample datasets (100 DEMO properties) and reports are illustrative.',
                '4. User Accounts — Credentials must remain confidential; demo OTP flows are provided for academic evaluation.',
                '5. Role-Based Access — Builder, Buyer, and Admin permissions are enforced server-side.',
                '6. User Responsibilities — Users must submit lawful, non-infringing materials and refrain from uploading sensitive real-world personal records.',
                '7. Accuracy of Submitted Information — Users are responsible for verifying project details entered.',
                '8. Document Upload Rules — Only PDF, PNG, JPG, or TXT up to 15 MB are permitted.',
                '9. Intellectual Property — Prototype interface, visualisations, and code remain the creator’s academic work.',
                '10. AI-Generated Information Disclaimer — AI assistant explanations are informational and not professional legal advice.',
                '11. OCR & Verification Limitations — OCR/cross-verification compares extracted text against project records; it does not authenticate land titles, signatures, or government seals.',
                '12. Blockchain Evidence Integrity Limitations — SHA-256 hash chaining proves file integrity relative to the stored version, not underlying document truth.',
                '13. Financial Calculator Disclaimer — Interest and refund calculators produce indicative figures only.',
                '14. No Payment Processing — RERA TRACK does not hold escrow funds, transfer money, or store banking credentials.',
                '15. No Legal Advice — Nothing on the platform constitutes a legal opinion or statutory determination.',
                '16. No Government Affiliation — Not operated by TNRERA, CMDA, DTCP, or MeitY.',
                '17. Acceptable Use — Automated scraping, privilege escalation attempts, or malicious uploads are prohibited.',
                '18. Account Suspension — Administrator may suspend abusive prototype accounts.',
                '19. Limitation of Liability — Provided as-is for academic evaluation, subject to rights that cannot be waived under applicable Indian law.',
                '20. Changes to Terms — Revisions will display an updated effective date.',
                '21. Contact Information — Rathika Priyanka S A · rathikapriyanka0206@gmail.com · 66660 99880.',
              ].map((clause) => (
                <div key={clause} className="border border-[#DCD8D0] bg-white p-3.5 text-[#1C2024]">
                  {clause}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
};
