export type UserRole = 'builder' | 'buyer' | 'admin';

export type PropertyCategory =
  | 'Independent House'
  | 'Apartment'
  | 'Villa'
  | 'Residential Plot'
  | 'Commercial Property';

export type ProjectStage =
  | 'Pre-registration'
  | 'Registration submitted'
  | 'Registered'
  | 'Construction'
  | 'Completion'
  | 'Handover';

export type ExemptionStatus =
  | 'Registration Required'
  | 'Potentially Exempt'
  | 'Requires Legal Review';

export type ComplianceStatusType =
  | 'Completed'
  | 'Pending'
  | 'Overdue'
  | 'Requires Review';

export type DocumentClassification =
  | 'Statutory requirement'
  | 'Conditional requirement'
  | 'Supporting evidence'
  | 'Optional platform information';

export type DocumentVerificationOutcome =
  | 'Passed configured checks'
  | 'Missing information'
  | 'Potential mismatch'
  | 'Unreadable document'
  | 'Requires human review';

export type DocumentDomainCategory =
  | 'Promoter Document'
  | 'Financial Document'
  | 'Buyer Document';

export type RiskSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  verified: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
  deletionRequestedAt?: string;
}

export interface ConsentRecord {
  id: string;
  userId: string;
  category:
    | 'terms_acceptance'
    | 'privacy_notice'
    | 'optional_analytics'
    | 'optional_communications';
  version: string;
  choice: boolean;
  timestamp: string;
  withdrawnAt?: string;
}

export interface GrievanceRecord {
  id: string;
  caseReference: string;
  userId?: string;
  name: string;
  email: string;
  category: string;
  description: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  stage: ProjectStage;
  targetDate: string;
  completedDate?: string;
  status: 'Completed' | 'In Progress' | 'Scheduled' | 'Delayed';
}

export interface ProjectEditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  fieldChanged: string;
  previousValue: string;
  newValue: string;
}

export interface ExemptionEvaluation {
  status: ExemptionStatus;
  provision: string;
  reason: string;
  evidenceRequired: string[];
  landThresholdSqm: number;
  unitThreshold: number;
  actualLandSqm: number;
  actualUnits: number;
  isDemo: true;
}

export interface ProjectRecord {
  id: string;
  isDemo: boolean;
  ownerUserId?: string;
  projectName: string;
  category: PropertyCategory;
  subType: string; // e.g., "Below 500 sq. ft.", "2 BHK", "Gated Villa", "30x40 Plot", "Retail Office"
  bhkOrUnitType: string;
  areaSqFt: number;
  carpetAreaSqFt: number;
  landExtentSqm: number;
  plotDimensions?: string;
  totalUnits: number;
  availableUnits: number;
  blocks: number;
  floors: number;
  priceLakhs: number;
  priceDisplay: string;
  promoterName: string;
  companyName: string;
  promoterType: 'Individual' | 'Private Limited' | 'Partnership' | 'LLP';
  maskedPan: string;
  address: string;
  locality: string;
  district: string;
  state: 'Tamil Nadu';
  pinCode: string;
  surveyNumber: string;
  coordinates: string;
  approvedParking: string;
  planningApproval: string;
  buildingApproval: string;
  nocDetails: string;
  isJdaProject: boolean;
  isPhasedDevelopment: boolean;
  renovationOnlyNoSale: boolean;
  registrationNumber: string; // Marked DEMO TN/DEMO/...
  registrationDate: string;
  registrationValidity: string;
  expectedCompletion: string;
  actualProgressPercent: number;
  stage: ProjectStage;
  exemption: ExemptionEvaluation;
  milestones: ProjectMilestone[];
  editHistory: ProjectEditEntry[];
  imageVariant: number; // 1..8 deterministic visual styling/crop
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  fileName: string;
  fileHash: string;
  previousHash: string;
  notes: string;
}

export interface OcrExtractedFields {
  projectName: string;
  promoterName: string;
  surveyNumber: string;
  landExtent: string;
  dates: string;
  registrationNumber: string;
  address: string;
  panMasked?: string;
  accountMasked?: string;
}

export interface CrossVerificationCheck {
  field: string;
  documentValue: string;
  projectRecordValue: string;
  matched: boolean;
  note: string;
}

export interface DocumentRecord {
  id: string;
  projectId: string;
  isDemo: boolean;
  title: string;
  documentType: string;
  domainCategory: DocumentDomainCategory;
  classification: DocumentClassification;
  legalReference: string;
  issueDate: string;
  validityDate: string;
  fileName: string;
  mimeType: string;
  fileSizeKb: number;
  verificationOutcome: DocumentVerificationOutcome;
  extractedFields: OcrExtractedFields;
  ocrRawText: string;
  crossChecks: CrossVerificationCheck[];
  mismatchAlerts: string[];
  missingInfoAlerts: string[];
  sampleDocumentBody: string;
  isPanDemo?: boolean;
  hash: string;
  previousHash: string;
  integrityVerified: boolean;
  versions: DocumentVersion[];
  reviewedBy?: string;
  reviewNotes?: string;
  uploadedAt: string;
}

export interface FinancialAccountRecord {
  projectId: string;
  bankName: string;
  branchName: string;
  maskedAccountNumber: string;
  ifscMasked: string;
  accountType: 'Separate Project Account — Sec 4(2)(l)(D)';
  totalCollectionsInr: number;
  seventyPercentAllocatedInr: number;
  withdrawnAmountInr: number;
  certifiedExpenditureInr: number;
  balanceRemainingInr: number;
  engineerCertStatus: 'Verified' | 'Pending' | 'Expired';
  architectCertStatus: 'Verified' | 'Pending' | 'Expired';
  caCertStatus: 'Verified' | 'Pending' | 'Expired';
  lastUpdated: string;
}

export interface FinancialTransaction {
  id: string;
  projectId: string;
  date: string;
  type: 'Collection (70% Pool)' | 'Collection (30% Operating)' | 'Certified Withdrawal' | 'Construction Expenditure';
  amountInr: number;
  reference: string;
  supportingCertificate?: string;
  description: string;
}

export interface BuyerPaymentRecord {
  id: string;
  projectId: string;
  buyerName: string;
  unitNumber: string;
  installmentTitle: string;
  dueDate: string;
  paidDate?: string;
  amountDueInr: number;
  amountPaidInr: number;
  receiptNumber?: string;
  demandLetterRef?: string;
  reconciliationStatus: 'Reconciled' | 'Pending Receipt' | 'Disputed';
}

export interface ComplianceCheckRecord {
  id: string;
  projectId: string;
  provision: string;
  legalSource: 'Central Act' | 'TN Rules';
  requirement: string;
  evidenceSummary: string;
  lastCheckedDate: string;
  status: ComplianceStatusType;
  responsibleRole: 'Promoter' | 'Buyer / Allottee' | 'Platform Admin';
  correctiveAction?: string;
}

export interface RiskAlertRecord {
  id: string;
  projectId: string;
  title: string;
  category: 'Missing Document' | 'Document Mismatch' | 'Financial Risk' | 'Deadline Alert' | 'Exemption Review';
  provision: string;
  evidence: string;
  likelihood: number; // 1..5
  impact: number; // 1..5
  score: number; // likelihood * impact
  severity: RiskSeverity;
  status: 'Open' | 'Action Assigned' | 'Verification Pending' | 'Resolved';
  assignedTo: string;
  correctiveActionPlan: string;
  correctiveDocumentId?: string;
  radarAngleDeg: number;
  createdAt: string;
  resolvedAt?: string;
}

export interface DisclosureRecord {
  id: string;
  projectId: string;
  quarter: string;
  bookedUnits: number;
  totalUnits: number;
  constructionPercent: number;
  approvalModifications: string;
  section11Status: 'Updated' | 'Pending' | 'Overdue';
  rule17PublicationRef: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'public';
  action: string;
  projectId?: string;
  details: string;
}

export interface RegulatoryProvision {
  id: string;
  source: 'Central Act' | 'TN Rules';
  provisionNumber: string;
  legalTitle: string;
  plainExplanation: string;
  responsibleRole: 'Promoter' | 'Allottee' | 'Authority' | 'Real Estate Agent';
  applicableStages: ProjectStage[];
  requiredEvidence: string[];
  applicabilityCondition: string;
  effectiveVersion: string;
  checklistGroup: string;
  agentOnly?: boolean;
  verifiedStatus: 'Verified Reference' | 'Pending legal verification';
}

export interface AmendmentSimulation {
  id: string;
  title: string;
  hypotheticalChange: string;
  affectedRules: string[];
  affectedDocuments: string[];
  affectedProjectCategories: PropertyCategory[];
  complianceImpact: string;
  suggestedWorkflowChanges: string[];
  createdBy: string;
  createdAt: string;
  isDemo: true;
}

export interface BuyerEnquiry {
  id: string;
  projectId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
