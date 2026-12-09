import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  Building2,
  ChevronRight,
  Database,
  FileCheck2,
  FileSpreadsheet,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Scale,
  Search,
  Shield,
  Sparkles,
  UserCog,
  X,
} from 'lucide-react';
import {
  AmendmentSimulation,
  DocumentRecord,
  ProjectRecord,
  UserAccount,
} from '../shared/types';
import { api, DashboardSummary, ProjectWorkspaceData, setAuthToken } from './utils/api';
import { AuthPortal } from './components/AuthPortal';
import { DocumentPreviewModal } from './components/DocumentPreviewModal';
import { ProjectSearchModule } from './components/ProjectSearchModule';
import { PublicPageRoute, PublicPages } from './components/PublicPages';
import { ComplianceMonitoringView } from './components/modules/ComplianceMonitoringView';
import { DashboardView, WorkspaceModuleId } from './components/modules/DashboardView';
import { DisclosuresReportsView } from './components/modules/DisclosuresReportsView';
import { DocumentManagementView } from './components/modules/DocumentManagementView';
import {
  AdminConsoleView,
  AiAssistantView,
  BlockchainHistoryView,
  HelpSupportView,
  PrivacyAndProfileView,
} from './components/modules/ExtraModulesView';
import { FinancialComplianceView } from './components/modules/FinancialComplianceView';
import { ProjectManagementView } from './components/modules/ProjectManagementView';
import { RegulatoryIntelligenceView } from './components/modules/RegulatoryIntelligenceView';
import { RiskAlertsView } from './components/modules/RiskAlertsView';

type AppViewMode = 'public' | 'public_directory' | 'auth' | 'workspace';

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('public');
  const [publicPage, setPublicPage] = useState<PublicPageRoute>('home');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [user, setUser] = useState<UserAccount | null>(null);

  const [activeModule, setActiveModule] = useState<WorkspaceModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [allProjects, setAllProjects] = useState<ProjectRecord[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('PROP-001');
  const [workspace, setWorkspace] = useState<ProjectWorkspaceData | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [amendments, setAmendments] = useState<AmendmentSimulation[]>([]);

  // Global Topbar Autocomplete Project Selector
  const [topSearch, setTopSearch] = useState('');
  const [topSearchOpen, setTopSearchOpen] = useState(false);

  // Document Inspection Modal
  const [previewTarget, setPreviewTarget] = useState<{
    document: DocumentRecord;
    project?: ProjectRecord;
  } | null>(null);

  const loadGlobalData = async () => {
    try {
      const [projRes, sumRes, amdRes] = await Promise.all([
        api.getProjects(),
        api.getDashboardSummary(),
        api.getAmendments(),
      ]);
      setAllProjects(projRes.projects);
      setSummary(sumRes);
      setAmendments(amdRes.simulations);
      if (projRes.projects.length > 0 && !projRes.projects.some((p) => p.id === selectedProjectId)) {
        setSelectedProjectId(projRes.projects[0].id);
      }
    } catch {
      // Initial network safety
    }
  };

  const loadWorkspace = async (projectId: string) => {
    if (!projectId) return;
    try {
      const ws = await api.getProjectWorkspace(projectId);
      setWorkspace(ws);
    } catch {
      setWorkspace(null);
    }
  };

  useEffect(() => {
    loadGlobalData();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      loadWorkspace(selectedProjectId);
    }
  }, [selectedProjectId, user?.id, user?.role]);

  const topSearchMatches = useMemo(() => {
    const q = topSearch.trim().toLowerCase();
    if (!q) return allProjects.slice(0, 10);
    return allProjects
      .filter(
        (p) =>
          p.projectName.toLowerCase().includes(q) ||
          p.promoterName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allProjects, topSearch]);

  const handleSignInSuccess = (signedInUser: UserAccount) => {
    setUser(signedInUser);
    setViewMode('workspace');
    setActiveModule(signedInUser.role === 'admin' ? 'admin' : 'dashboard');
    loadGlobalData();
    loadWorkspace(selectedProjectId);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setViewMode('public');
    setPublicPage('home');
  };

  const handleInspectDocument = async (doc: DocumentRecord, proj?: ProjectRecord) => {
    try {
      const res = await api.getDocument(doc.id);
      setPreviewTarget({ document: res.document, project: res.project || proj });
    } catch {
      setPreviewTarget({ document: doc, project: proj });
    }
  };

  if (viewMode === 'public') {
    return (
      <>
        <PublicPages
          activePage={publicPage}
          onNavigate={(page) => setPublicPage(page)}
          onOpenAuth={(mode) => {
            setAuthMode(mode);
            setViewMode('auth');
          }}
          onExploreDirectory={() => setViewMode('public_directory')}
          summary={summary}
        />
        {previewTarget && (
          <DocumentPreviewModal
            document={previewTarget.document}
            project={previewTarget.project}
            onClose={() => setPreviewTarget(null)}
          />
        )}
      </>
    );
  }

  if (viewMode === 'public_directory') {
    return (
      <div className="min-h-screen bg-[#F7F5F0] text-[#1C2024] p-4 sm:p-8">
        <div className="mx-auto max-w-7xl">
          <ProjectSearchModule
            allProjects={allProjects}
            selectedProjectId={selectedProjectId}
            onSelectProject={(p) => setSelectedProjectId(p.id)}
            onInspectDocument={handleInspectDocument}
            isPublicMode
            onBackPublic={() => setViewMode('public')}
          />
        </div>
        {previewTarget && (
          <DocumentPreviewModal
            document={previewTarget.document}
            project={previewTarget.project}
            onClose={() => setPreviewTarget(null)}
          />
        )}
      </div>
    );
  }

  if (viewMode === 'auth' || !user) {
    return (
      <AuthPortal
        initialMode={authMode}
        onSuccess={handleSignInSuccess}
        onBackHome={() => setViewMode('public')}
        onOpenPublicPage={(page) => {
          setPublicPage(page);
          setViewMode('public');
        }}
      />
    );
  }

  const mainNav: { id: WorkspaceModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: '2. Project Management', icon: Building2 },
    { id: 'regulatory', label: '3. Regulatory Intelligence', icon: Scale },
    { id: 'documents', label: '4. Document Management', icon: FileCheck2 },
    { id: 'financial', label: '5. Financial Compliance', icon: Landmark },
    { id: 'compliance', label: '6. Compliance Monitoring', icon: Activity },
    { id: 'risks', label: '7. Risk Alerts & Actions', icon: AlertTriangle },
    { id: 'reports', label: '8. Disclosures & Reports', icon: FileSpreadsheet },
    { id: 'properties', label: '9. Property Information', icon: Search },
  ];

  const extraNav: { id: WorkspaceModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'assistant', label: 'AI Regulatory Assistant', icon: Bot },
    { id: 'amendments', label: 'Amendment Simulator', icon: Sparkles },
    { id: 'blockchain', label: 'Blockchain Evidence', icon: Link2 },
    { id: 'profile', label: 'Profile & Security', icon: UserCog },
    { id: 'privacy', label: 'Privacy Centre', icon: Shield },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  const activeLabel =
    mainNav.find((n) => n.id === activeModule)?.label ||
    extraNav.find((n) => n.id === activeModule)?.label ||
    (activeModule === 'admin' ? 'Administrator Governance' : 'Workspace');

  const selectedProject = workspace?.project || allProjects[0];

  return (
    <div className="min-h-screen flex bg-[#F7F5F0] text-[#1C2024]">
      {/* Fixed Left Sidebar (Desktop) & Drawer (Mobile) */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 border-r-2 border-[#1C2024] bg-[#F3EFEA] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b-2 border-[#1C2024] bg-[#FFFFFF] px-5 py-4">
          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="flex items-baseline gap-1.5 font-display text-xl font-bold tracking-tight text-[#1C2024] uppercase"
          >
            RERA TRACK
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#8E2800] font-semibold">
              TN
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#646A72] hover:text-[#1C2024]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 text-xs">
          <div>
            <div className="px-2.5 pb-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[#646A72]">
              MAIN WORKFLOW
            </div>
            <div className="space-y-0.5">
              {mainNav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-2.5 py-2 text-left transition-colors ${
                    activeModule === item.id
                      ? 'bg-[#8E2800] text-white font-semibold'
                      : 'text-[#1C2024]/80 hover:bg-[#FFFFFF] hover:text-[#1C2024]'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="px-2.5 pb-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[#646A72]">
              SERVICES
            </div>
            <div className="space-y-0.5">
              {extraNav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'amendments') {
                      setActiveModule('regulatory');
                    } else {
                      setActiveModule(item.id);
                    }
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-2.5 py-2 text-left transition-colors ${
                    activeModule === item.id
                      ? 'bg-[#8E2800] text-white font-semibold'
                      : 'text-[#1C2024]/80 hover:bg-[#FFFFFF] hover:text-[#1C2024]'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {user.role === 'admin' && (
            <div>
              <div className="px-2.5 pb-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[#8E2800] font-semibold">
                ADMIN GOVERNANCE
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveModule('admin');
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-2.5 py-2 text-left transition-colors ${
                  activeModule === 'admin'
                    ? 'bg-[#8E2800] text-white font-semibold'
                    : 'text-[#1C2024] hover:bg-[#FFFFFF]'
                }`}
              >
                <Database className="h-4 w-4 shrink-0" />
                <span className="truncate">Admin Review & Audit Logs</span>
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-[#DCD8D0] bg-[#EFECE6] p-3 text-xs space-y-2.5">
          <div className="px-1">
            <div className="font-semibold text-[#1C2024] truncate">{user.name}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A72]">{user.role}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 border border-[#1C2024] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:bg-[#1C2024] hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Secure Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workstation Header */}
        <header className="no-print sticky top-0 z-30 border-b-2 border-[#1C2024] bg-[#FFFFFF]/95 px-4 sm:px-6 py-3 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden border border-[#1C2024] p-1.5 text-[#1C2024]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <nav className="flex items-center gap-1.5 font-mono text-xs text-[#646A72] truncate">
                <button
                  type="button"
                  onClick={() => setActiveModule('dashboard')}
                  className="hover:text-[#8E2800] uppercase tracking-wider"
                >
                  Workspace
                </button>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="font-semibold text-[#1C2024] truncate">{activeLabel}</span>
              </nav>
            </div>

            {/* Global Project Autocomplete Selector across all 100+ projects */}
            <div className="relative flex-1 max-w-md min-w-[220px]">
              <div className="flex items-center gap-2 border border-[#1C2024] bg-[#FAF8F5] px-3 py-1.5 text-xs focus-within:border-[#8E2800]">
                <Search className="h-3.5 w-3.5 text-[#646A72] shrink-0" />
                <input
                  value={topSearch}
                  onFocus={() => setTopSearchOpen(true)}
                  onChange={(e) => {
                    setTopSearch(e.target.value);
                    setTopSearchOpen(true);
                  }}
                  placeholder={
                    selectedProject
                      ? `Active: ${selectedProject.id} · ${selectedProject.projectName}`
                      : 'Switch project across 100 demo records...'
                  }
                  className="w-full bg-transparent text-[#1C2024] placeholder:text-[#646A72] focus:outline-none"
                />
                {topSearchOpen && (
                  <button
                    type="button"
                    onClick={() => setTopSearchOpen(false)}
                    className="text-[#646A72] hover:text-[#1C2024]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {topSearchOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 max-h-72 overflow-y-auto border-2 border-[#1C2024] bg-[#FFFFFF] p-1.5 shadow-xl z-40">
                  <div className="px-2 py-1 font-mono text-[10px] tracking-wider uppercase text-[#646A72] border-b border-[#DCD8D0]">
                    SELECT ACTIVE PROJECT ({allProjects.length} INDEXED)
                  </div>
                  {topSearchMatches.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(p.id);
                        setTopSearch('');
                        setTopSearchOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs border-b border-[#DCD8D0]/50 last:border-0 ${
                        p.id === selectedProjectId ? 'bg-[#8E2800]/10 text-[#1C2024]' : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1C2024] truncate">{p.projectName}</div>
                        <div className="text-[10px] text-[#646A72] truncate">
                          {p.promoterName} · {p.category} · {p.locality}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-[#8E2800] shrink-0">{p.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {selectedProject && (
                <span className="hidden sm:inline font-mono text-[11px] text-[#646A72]">
                  Stage: <strong className="text-[#1C2024]">{selectedProject.stage}</strong>
                </span>
              )}
              <button
                type="button"
                onClick={() => setActiveModule('assistant')}
                className="inline-flex items-center gap-1.5 border border-[#1C2024] bg-[#FAF8F5] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800] whitespace-nowrap transition-colors"
              >
                <Bot className="h-3.5 w-3.5 text-[#8E2800]" /> AI Assistant
              </button>
            </div>
          </div>
        </header>

        {/* Module Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Consistent Workflow Return Bar */}
          {activeModule !== 'dashboard' && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD8D0] pb-3 text-xs text-[#646A72]">
              <button
                type="button"
                onClick={() => setActiveModule('dashboard')}
                className="font-mono uppercase tracking-wider text-[#1C2024] hover:text-[#8E2800]"
              >
                ← Return to Dashboard
              </button>
              {selectedProject && (
                <div className="font-mono text-[11px]">
                  Active Workspace: <span className="font-semibold text-[#1C2024]">{selectedProject.id}</span> ·{' '}
                  <span>{selectedProject.promoterName}</span> ·{' '}
                  <span className="font-semibold text-[#1B663E]">{selectedProject.exemption.status}</span>
                </div>
              )}
            </div>
          )}

          {activeModule === 'dashboard' && (
            <DashboardView
              user={user}
              summary={summary}
              workspace={workspace}
              onNavigateModule={setActiveModule}
            />
          )}

          {activeModule === 'projects' && selectedProject && (
            <ProjectManagementView
              user={user}
              project={selectedProject}
              onProjectCreated={(created) => {
                setAllProjects((prev) => [created, ...prev]);
                setSelectedProjectId(created.id);
                loadGlobalData();
              }}
              onProjectUpdated={(updated) => {
                setAllProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
                loadWorkspace(updated.id);
                loadGlobalData();
              }}
              onNextModule={() => setActiveModule('regulatory')}
            />
          )}

          {activeModule === 'regulatory' && selectedProject && (
            <RegulatoryIntelligenceView
              user={user}
              project={selectedProject}
              amendments={amendments}
              onRefreshAmendments={loadGlobalData}
              onGoToDocuments={() => setActiveModule('documents')}
            />
          )}

          {activeModule === 'documents' && selectedProject && workspace && (
            <DocumentManagementView
              user={user}
              project={selectedProject}
              documents={workspace.documents}
              onInspectDocument={handleInspectDocument}
              onRefreshWorkspace={() => {
                loadWorkspace(selectedProject.id);
                loadGlobalData();
              }}
              onNextModule={() => setActiveModule('financial')}
            />
          )}

          {activeModule === 'financial' && selectedProject && workspace && (
            <FinancialComplianceView
              user={user}
              project={selectedProject}
              account={workspace.financialAccount}
              transactions={workspace.financialTransactions}
              buyerPayments={workspace.buyerPayments}
              documents={workspace.documents}
              onInspectDocument={handleInspectDocument}
              onRefreshWorkspace={() => {
                loadWorkspace(selectedProject.id);
                loadGlobalData();
              }}
              onNextModule={() => setActiveModule('compliance')}
            />
          )}

          {activeModule === 'compliance' && selectedProject && workspace && (
            <ComplianceMonitoringView
              user={user}
              project={selectedProject}
              checks={workspace.complianceChecks}
              onRefreshWorkspace={() => {
                loadWorkspace(selectedProject.id);
                loadGlobalData();
              }}
              onNextModule={() => setActiveModule('risks')}
            />
          )}

          {activeModule === 'risks' && selectedProject && workspace && (
            <RiskAlertsView
              user={user}
              project={selectedProject}
              risks={workspace.riskAlerts}
              onRefreshWorkspace={() => {
                loadWorkspace(selectedProject.id);
                loadGlobalData();
              }}
              onGoToUploadCorrection={() => setActiveModule('documents')}
              onNextModule={() => setActiveModule('reports')}
            />
          )}

          {activeModule === 'reports' && workspace && (
            <DisclosuresReportsView workspace={workspace} />
          )}

          {activeModule === 'properties' && (
            <ProjectSearchModule
              allProjects={allProjects}
              selectedProjectId={selectedProjectId}
              onSelectProject={(proj, jump) => {
                setSelectedProjectId(proj.id);
                if (jump) setActiveModule('projects');
              }}
              onInspectDocument={handleInspectDocument}
            />
          )}

          {activeModule === 'assistant' && selectedProject && (
            <AiAssistantView project={selectedProject} user={user} />
          )}

          {activeModule === 'blockchain' && selectedProject && workspace && (
            <BlockchainHistoryView project={selectedProject} documents={workspace.documents} />
          )}

          {(activeModule === 'profile' || activeModule === 'privacy') && (
            <PrivacyAndProfileView
              mode={activeModule}
              user={user}
              onUserUpdated={setUser}
              onOpenPublicPage={(page) => {
                setPublicPage(page);
                setViewMode('public');
              }}
            />
          )}

          {activeModule === 'admin' && selectedProject && (
            <AdminConsoleView
              user={user}
              project={selectedProject}
              onInspectDocument={handleInspectDocument}
              onRefreshWorkspace={() => {
                loadWorkspace(selectedProject.id);
                loadGlobalData();
              }}
            />
          )}

          {activeModule === 'help' && (
            <HelpSupportView
              onOpenPublicPage={(page) => {
                setPublicPage(page);
                setViewMode('public');
              }}
            />
          )}
        </main>
      </div>

      {previewTarget && (
        <DocumentPreviewModal
          document={previewTarget.document}
          project={previewTarget.project}
          onClose={() => setPreviewTarget(null)}
        />
      )}
    </div>
  );
}
