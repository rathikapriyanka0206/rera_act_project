import {
  AmendmentSimulation,
  BuyerPaymentRecord,
  ComplianceCheckRecord,
  ConsentRecord,
  DisclosureRecord,
  DocumentRecord,
  FinancialAccountRecord,
  FinancialTransaction,
  GrievanceRecord,
  ProjectRecord,
  RegulatoryProvision,
  RiskAlertRecord,
  UserAccount,
  UserRole,
} from '../../shared/types';

let memoryAuthToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryAuthToken) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface DashboardSummary {
  totalProjects: number;
  activeProjects: number;
  completedChecks: number;
  pendingChecks: number;
  overdueChecks: number;
  docsRequiringReview: number;
  activeRiskAlerts: number;
  verifiedFinancialAccounts: number;
  totalFinancialAccounts: number;
  recentAuditLogs: {
    id: string;
    timestamp: string;
    actorName: string;
    actorRole: string;
    action: string;
    projectId?: string;
    details: string;
  }[];
}

export interface ProjectWorkspaceData {
  project: ProjectRecord;
  documents: DocumentRecord[];
  financialAccount: FinancialAccountRecord | null;
  financialTransactions: FinancialTransaction[];
  buyerPayments: BuyerPaymentRecord[];
  complianceChecks: ComplianceCheckRecord[];
  riskAlerts: RiskAlertRecord[];
  disclosures: DisclosureRecord[];
}

export const api = {
  getAdminStatus: () => request<{ claimed: boolean }>('/api/auth/admin-status'),
  claimAdmin: (passcode: string) =>
    request<{ user: UserAccount; token: string }>('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'builder' | 'buyer';
    acceptedTerms: boolean;
    acceptedPrivacy: boolean;
    optionalAnalytics: boolean;
    optionalCommunications: boolean;
  }) =>
    request<{ user: UserAccount; token: string; demoOtp: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string; role?: UserRole }) =>
    request<{ user: UserAccount; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  requestOtp: (email: string, role: 'builder' | 'buyer') =>
    request<{ demoOtp: string; email: string }>('/api/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    }),
  verifyOtp: (email: string, otp: string, role?: 'builder' | 'buyer') =>
    request<{ user: UserAccount; token: string }>('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, role }),
    }),
  getMe: () => request<{ user: UserAccount }>('/api/auth/me'),

  getDashboardSummary: () => request<DashboardSummary>('/api/dashboard/summary'),

  getProjects: (params?: {
    q?: string;
    category?: string;
    stage?: string;
    district?: string;
    exemptionStatus?: string;
    minPriceLakhs?: string;
    maxPriceLakhs?: string;
    smallHouseOnly?: boolean;
  }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set('q', params.q);
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.stage && params.stage !== 'All') search.set('stage', params.stage);
    if (params?.district && params.district !== 'All') search.set('district', params.district);
    if (params?.exemptionStatus && params.exemptionStatus !== 'All') {
      search.set('exemptionStatus', params.exemptionStatus);
    }
    if (params?.minPriceLakhs) search.set('minPriceLakhs', params.minPriceLakhs);
    if (params?.maxPriceLakhs) search.set('maxPriceLakhs', params.maxPriceLakhs);
    if (params?.smallHouseOnly) search.set('smallHouseOnly', 'true');
    return request<{ total: number; projects: ProjectRecord[] }>(`/api/projects?${search.toString()}`);
  },

  createProject: (payload: Partial<ProjectRecord>) =>
    request<{ project: ProjectRecord }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProject: (projectId: string, updates: Partial<ProjectRecord>) =>
    request<{ project: ProjectRecord }>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  getProjectWorkspace: (projectId: string) =>
    request<ProjectWorkspaceData>(`/api/projects/${encodeURIComponent(projectId)}/workspace`),

  getDocument: (docId: string) =>
    request<{ document: DocumentRecord; project: ProjectRecord }>(
      `/api/documents/${encodeURIComponent(docId)}`
    ),

  ocrPreview: (payload: { projectId: string; documentType: string; rawText: string }) =>
    request<{
      extracted: DocumentRecord['extractedFields'];
      summary: string;
      poweredBy: string;
    }>('/api/documents/ocr-preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  uploadDocument: (payload: {
    projectId: string;
    title: string;
    documentType: string;
    domainCategory: DocumentRecord['domainCategory'];
    classification: DocumentRecord['classification'];
    legalReference: string;
    fileName: string;
    mimeType: string;
    fileSizeKb: number;
    ocrRawText: string;
    extractedFields: DocumentRecord['extractedFields'];
    correctiveForRiskId?: string;
  }) =>
    request<{ document: DocumentRecord; generatedRisk?: RiskAlertRecord }>('/api/documents/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  recordFinancialEntry: (payload: {
    projectId: string;
    type: FinancialTransaction['type'];
    amountInr: number;
    reference: string;
    supportingCertificate?: string;
    description: string;
    certUpdates?: Partial<
      Pick<FinancialAccountRecord, 'engineerCertStatus' | 'architectCertStatus' | 'caCertStatus'>
    >;
  }) =>
    request<{ account: FinancialAccountRecord; transaction: FinancialTransaction }>(
      '/api/financial/entry',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  recordBuyerPayment: (payload: {
    projectId: string;
    unitNumber: string;
    installmentTitle: string;
    amountDueInr: number;
    amountPaidInr: number;
    receiptNumber: string;
    demandLetterRef?: string;
  }) =>
    request<{ payment: BuyerPaymentRecord }>('/api/financial/buyer-payment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  reverifyCompliance: (projectId: string) =>
    request<{ complianceChecks: ComplianceCheckRecord[] }>(
      `/api/compliance/${encodeURIComponent(projectId)}/reverify`,
      { method: 'POST' }
    ),

  updateRiskAlert: (
    riskId: string,
    updates: {
      status?: RiskAlertRecord['status'];
      assignedTo?: string;
      correctiveActionPlan?: string;
      likelihood?: number;
      impact?: number;
    }
  ) =>
    request<{ riskAlert: RiskAlertRecord }>(`/api/risks/${encodeURIComponent(riskId)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  getProvisions: () => request<{ provisions: RegulatoryProvision[] }>('/api/legal/provisions'),
  getAmendments: () => request<{ simulations: AmendmentSimulation[] }>('/api/legal/amendments'),
  createAmendment: (payload: Omit<AmendmentSimulation, 'id' | 'createdBy' | 'createdAt' | 'isDemo'>) =>
    request<{ simulation: AmendmentSimulation }>('/api/legal/amendments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  askAssistant: (question: string, projectId?: string) =>
    request<{ answer: string; poweredBy: string; error?: string }>('/api/ai/assistant', {
      method: 'POST',
      body: JSON.stringify({ question, projectId }),
    }),

  getPrivacyMe: () =>
    request<{ consents: ConsentRecord[]; grievances: GrievanceRecord[] }>('/api/privacy/me'),
  updateConsent: (category: ConsentRecord['category'], choice: boolean) =>
    request<{ consent: ConsentRecord }>('/api/privacy/consent', {
      method: 'POST',
      body: JSON.stringify({ category, choice }),
    }),
  submitGrievance: (payload: {
    name: string;
    email: string;
    category: string;
    description: string;
  }) =>
    request<{ grievance: GrievanceRecord }>('/api/privacy/grievance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  requestDeletion: () =>
    request<{ user: UserAccount; message: string }>('/api/privacy/deletion-request', {
      method: 'POST',
    }),
  updateProfile: (payload: { name: string; phone: string; twoFactorEnabled?: boolean }) =>
    request<{ user: UserAccount }>('/api/privacy/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  exportPersonalData: () => request<Record<string, unknown>>('/api/privacy/export'),

  submitEnquiry: (payload: {
    projectId: string;
    name: string;
    email: string;
    phone: string;
    message: string;
  }) =>
    request('/api/public/enquiry', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitContact: (payload: { name: string; email: string; subject: string; message: string }) =>
    request<{ confirmationId: string }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminOverview: () =>
    request<{
      users: UserAccount[];
      flaggedDocuments: DocumentRecord[];
      openRisks: RiskAlertRecord[];
      auditLogs: DashboardSummary['recentAuditLogs'];
      grievances: GrievanceRecord[];
      enquiriesCount: number;
      contactMessagesCount: number;
    }>('/api/admin/overview'),

  updateUserRole: (userId: string, role: UserRole) =>
    request<{ user: UserAccount }>(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  reviewDocument: (
    docId: string,
    decision: 'Passed configured checks' | 'Potential mismatch' | 'Requires human review',
    notes: string
  ) =>
    request<{ document: DocumentRecord }>(`/api/admin/documents/${encodeURIComponent(docId)}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision, notes }),
    }),
};
