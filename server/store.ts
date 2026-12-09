import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { evaluateExemptionStatus } from '../shared/legalFramework';
import {
  AmendmentSimulation,
  AuditLogEntry,
  BuyerEnquiry,
  BuyerPaymentRecord,
  ComplianceCheckRecord,
  ConsentRecord,
  ContactMessage,
  DisclosureRecord,
  DocumentRecord,
  FinancialAccountRecord,
  FinancialTransaction,
  GrievanceRecord,
  ProjectRecord,
  RiskAlertRecord,
  RiskSeverity,
  UserAccount,
  UserRole,
} from '../shared/types';
import { generateSeedDataset } from './seedDataset';

interface StoredCredentialUser extends UserAccount {
  passwordHash: string;
  passwordSalt: string;
}

interface OtpChallenge {
  email: string;
  code: string;
  role: UserRole;
  name: string;
  phone: string;
  expiresAt: number;
}

interface DatabaseState {
  users: StoredCredentialUser[];
  projects: ProjectRecord[];
  documents: DocumentRecord[];
  financialAccounts: FinancialAccountRecord[];
  financialTransactions: FinancialTransaction[];
  buyerPayments: BuyerPaymentRecord[];
  complianceChecks: ComplianceCheckRecord[];
  riskAlerts: RiskAlertRecord[];
  disclosures: DisclosureRecord[];
  auditLogs: AuditLogEntry[];
  consentRecords: ConsentRecord[];
  grievances: GrievanceRecord[];
  amendmentSimulations: AmendmentSimulation[];
  enquiries: BuyerEnquiry[];
  contactMessages: ContactMessage[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'reratrack_db.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const otpChallenges = new Map<string, OtpChallenge>();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(expectedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sha256Hex(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function classifyRisk(score: number): RiskSeverity {
  if (score <= 4) return 'Low';
  if (score <= 9) return 'Medium';
  if (score <= 16) return 'High';
  return 'Critical';
}

function loadOrCreateState(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.projects) && parsed.projects.length >= 100) {
        return parsed;
      }
    } catch {
      // Regenerate fresh seed if corrupted
    }
  }

  const seed = generateSeedDataset();
  const initialState: DatabaseState = {
    users: [
      {
        id: 'USR-BUILDER-DEMO',
        name: 'Rathika Developers (Demo Workspace)',
        email: 'builder-demo@reratrack.edu.in',
        phone: '90000 11111',
        role: 'builder',
        verified: true,
        twoFactorEnabled: false,
        createdAt: '2026-01-10T09:00:00Z',
        passwordHash: '',
        passwordSalt: '',
      },
      {
        id: 'USR-BUYER-DEMO',
        name: 'Aravindh K (Demo Allottee)',
        email: 'buyer-demo@reratrack.edu.in',
        phone: '90000 22222',
        role: 'buyer',
        verified: true,
        twoFactorEnabled: false,
        createdAt: '2026-01-12T09:00:00Z',
        passwordHash: '',
        passwordSalt: '',
      },
    ],
    projects: seed.projects,
    documents: seed.documents,
    financialAccounts: seed.financialAccounts,
    financialTransactions: seed.financialTransactions,
    buyerPayments: seed.buyerPayments,
    complianceChecks: seed.complianceChecks,
    riskAlerts: seed.riskAlerts,
    disclosures: seed.disclosures,
    auditLogs: [
      {
        id: 'AUD-INIT-001',
        timestamp: '2026-12-01T08:00:00Z',
        actorId: 'SYSTEM',
        actorName: 'RERA TRACK Seed Engine',
        actorRole: 'admin',
        action: 'DATASET_INITIALIZED',
        details: 'Initialized 100 Tamil Nadu DEMO property profiles, 15 fictional builders, and connected regulatory checks.',
      },
    ],
    consentRecords: [
      {
        id: 'CNS-DEMO-1',
        userId: 'USR-BUILDER-DEMO',
        category: 'terms_acceptance',
        version: 'v1.0-2026',
        choice: true,
        timestamp: '2026-01-10T09:00:00Z',
      },
      {
        id: 'CNS-DEMO-2',
        userId: 'USR-BUILDER-DEMO',
        category: 'privacy_notice',
        version: 'DPDP-Proto-v1.0',
        choice: true,
        timestamp: '2026-01-10T09:00:00Z',
      },
    ],
    grievances: [],
    amendmentSimulations: [
      {
        id: 'SIM-DEMO-1',
        title: 'Quarterly Structural Progress Photo Geotagging (Hypothetical Demo)',
        hypotheticalChange:
          'Hypothetical requirement for promoters to attach EXIF-geotagged site photographs with Engineer Certificate under TN Rule 5.',
        affectedRules: ['TN Rule 5', 'Central Act Section 11', 'TN Rule 17'],
        affectedDocuments: ['Engineer Certificate', 'Quarterly Progress Update'],
        affectedProjectCategories: ['Apartment', 'Villa', 'Commercial Property'],
        complianceImpact:
          'Projects currently at Construction stage would require quarterly geotagged visual verification before withdrawal certification.',
        suggestedWorkflowChanges: [
          'Add coordinate verification check to Document Upload OCR pipeline',
          'Update TN Rule 5 checklist item with geo-timestamp evidence',
        ],
        createdBy: 'Rathika Priyanka S A',
        createdAt: '2026-11-18T11:00:00Z',
        isDemo: true,
      },
    ],
    enquiries: [],
    contactMessages: [],
  };

  fs.writeFileSync(DB_PATH, JSON.stringify(initialState, null, 2), 'utf8');
  return initialState;
}

class ReraTrackStore {
  private state: DatabaseState;

  constructor() {
    this.state = loadOrCreateState();
  }

  private persist() {
    fs.writeFileSync(DB_PATH, JSON.stringify(this.state, null, 2), 'utf8');
  }

  public addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
    this.state.auditLogs.unshift({
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    if (this.state.auditLogs.length > 500) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 500);
    }
    this.persist();
  }

  // Token signing & verification (HMAC-SHA256)
  public createSessionToken(user: UserAccount): string {
    const payload = {
      uid: user.id,
      role: user.role,
      email: user.email,
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12h
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    return `${encoded}.${sig}`;
  }

  public verifySessionToken(token: string | undefined): UserAccount | null {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
      if (!payload || payload.exp < Date.now()) return null;
      const user = this.state.users.find((u) => u.id === payload.uid);
      if (!user) return null;
      return this.sanitizeUser(user);
    } catch {
      return null;
    }
  }

  private sanitizeUser(u: StoredCredentialUser): UserAccount {
    const { passwordHash: _ph, passwordSalt: _ps, ...clean } = u;
    return clean;
  }

  public isAdminClaimed(): boolean {
    if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
      return true;
    }
    return this.state.users.some((u) => u.role === 'admin' && u.passwordHash.length > 0);
  }

  public claimAdminAccount(passcode: string): { user: UserAccount; token: string } | { error: string } {
    if (this.isAdminClaimed()) {
      return { error: 'Administrator credentials are already configured.' };
    }
    if (!passcode || passcode.length < 8) {
      return { error: 'Admin passcode must be at least 8 characters.' };
    }
    const { hash, salt } = hashPassword(passcode);
    const existing = this.state.users.find((u) => u.role === 'admin');
    const adminUser: StoredCredentialUser = existing || {
      id: 'USR-ADMIN-RATHIKA',
      name: 'Rathika Priyanka S A',
      email: 'rathikapriyanka0206@gmail.com',
      phone: '66660 99880',
      role: 'admin',
      verified: true,
      twoFactorEnabled: true,
      createdAt: new Date().toISOString(),
      passwordHash: hash,
      passwordSalt: salt,
    };
    adminUser.passwordHash = hash;
    adminUser.passwordSalt = salt;
    if (!existing) {
      this.state.users.push(adminUser);
    }
    this.addAuditLog({
      actorId: adminUser.id,
      actorName: adminUser.name,
      actorRole: 'admin',
      action: 'ADMIN_SETUP_CLAIMED',
      details: 'Administrator claimed initial platform security credentials.',
    });
    const clean = this.sanitizeUser(adminUser);
    return { user: clean, token: this.createSessionToken(clean) };
  }

  public registerUser(params: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'builder' | 'buyer';
    acceptedTerms: boolean;
    acceptedPrivacy: boolean;
    optionalAnalytics: boolean;
    optionalCommunications: boolean;
  }): { user: UserAccount; token: string; demoOtp: string } | { error: string } {
    if (!params.acceptedTerms || !params.acceptedPrivacy) {
      return { error: 'You must accept the Terms & Conditions and acknowledge the Privacy Notice.' };
    }
    const normalizedEmail = params.email.trim().toLowerCase();
    if (!normalizedEmail.includes('@') || params.password.length < 6) {
      return { error: 'Valid email and password (minimum 6 characters) are required.' };
    }
    if (this.state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { error: 'An account with this email already exists.' };
    }
    const { hash, salt } = hashPassword(params.password);
    const newUser: StoredCredentialUser = {
      id: `USR-${Date.now().toString(36).toUpperCase()}`,
      name: params.name.trim(),
      email: normalizedEmail,
      phone: params.phone.trim(),
      role: params.role,
      verified: false,
      twoFactorEnabled: false,
      createdAt: new Date().toISOString(),
      passwordHash: hash,
      passwordSalt: salt,
    };
    this.state.users.push(newUser);

    const now = new Date().toISOString();
    this.state.consentRecords.push(
      {
        id: `CNS-${Date.now()}-1`,
        userId: newUser.id,
        category: 'terms_acceptance',
        version: 'v1.0-2026',
        choice: true,
        timestamp: now,
      },
      {
        id: `CNS-${Date.now()}-2`,
        userId: newUser.id,
        category: 'privacy_notice',
        version: 'DPDP-Proto-v1.0',
        choice: true,
        timestamp: now,
      },
      {
        id: `CNS-${Date.now()}-3`,
        userId: newUser.id,
        category: 'optional_analytics',
        version: 'DPDP-Proto-v1.0',
        choice: Boolean(params.optionalAnalytics),
        timestamp: now,
      },
      {
        id: `CNS-${Date.now()}-4`,
        userId: newUser.id,
        category: 'optional_communications',
        version: 'DPDP-Proto-v1.0',
        choice: Boolean(params.optionalCommunications),
        timestamp: now,
      }
    );

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    otpChallenges.set(normalizedEmail, {
      email: normalizedEmail,
      code: otpCode,
      role: params.role,
      name: newUser.name,
      phone: newUser.phone,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    this.addAuditLog({
      actorId: newUser.id,
      actorName: newUser.name,
      actorRole: newUser.role,
      action: 'USER_REGISTERED',
      details: `Registered new ${newUser.role} account; DPDP consent preferences recorded.`,
    });

    const clean = this.sanitizeUser(newUser);
    return { user: clean, token: this.createSessionToken(clean), demoOtp: otpCode };
  }

  public loginWithPassword(params: {
    email: string;
    password: string;
    role?: UserRole;
  }): { user: UserAccount; token: string } | { error: string } {
    const email = params.email.trim().toLowerCase();

    // Admin login check via ADMIN_PASSCODE env override or stored claimed hash
    if (params.role === 'admin' || email === 'rathikapriyanka0206@gmail.com') {
      const envPass = process.env.ADMIN_PASSCODE?.trim();
      const storedAdmin = this.state.users.find((u) => u.role === 'admin');
      if (envPass && envPass.length > 0) {
        const bufIn = Buffer.from(params.password);
        const bufEnv = Buffer.from(envPass);
        if (bufIn.length !== bufEnv.length || !crypto.timingSafeEqual(bufIn, bufEnv)) {
          return { error: 'Invalid administrator credentials.' };
        }
        const adminObj: StoredCredentialUser = storedAdmin || {
          id: 'USR-ADMIN-RATHIKA',
          name: 'Rathika Priyanka S A',
          email: 'rathikapriyanka0206@gmail.com',
          phone: '66660 99880',
          role: 'admin',
          verified: true,
          twoFactorEnabled: true,
          createdAt: new Date().toISOString(),
          passwordHash: '',
          passwordSalt: '',
        };
        if (!storedAdmin) this.state.users.push(adminObj);
        const clean = this.sanitizeUser(adminObj);
        this.addAuditLog({
          actorId: clean.id,
          actorName: clean.name,
          actorRole: 'admin',
          action: 'ADMIN_SIGN_IN',
          details: 'Administrator signed in via server-verified passcode.',
        });
        return { user: clean, token: this.createSessionToken(clean) };
      }

      if (!storedAdmin || !storedAdmin.passwordHash) {
        return { error: 'Administrator account not yet claimed. Use the Admin Setup form.' };
      }
      if (!verifyPassword(params.password, storedAdmin.passwordHash, storedAdmin.passwordSalt)) {
        return { error: 'Invalid administrator passcode.' };
      }
      const clean = this.sanitizeUser(storedAdmin);
      this.addAuditLog({
        actorId: clean.id,
        actorName: clean.name,
        actorRole: 'admin',
        action: 'ADMIN_SIGN_IN',
        details: 'Administrator signed in.',
      });
      return { user: clean, token: this.createSessionToken(clean) };
    }

    const user = this.state.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !user.passwordHash) {
      return { error: 'Invalid email or password. For demo accounts, use Demo OTP Sign-In.' };
    }
    if (!verifyPassword(params.password, user.passwordHash, user.passwordSalt)) {
      return { error: 'Invalid email or password.' };
    }
    const clean = this.sanitizeUser(user);
    this.addAuditLog({
      actorId: clean.id,
      actorName: clean.name,
      actorRole: clean.role,
      action: 'USER_SIGN_IN',
      details: `${clean.role} signed in with password.`,
    });
    return { user: clean, token: this.createSessionToken(clean) };
  }

  public requestDemoOtp(params: { email: string; role: 'builder' | 'buyer' }): {
    demoOtp: string;
    email: string;
  } {
    const email = params.email.trim().toLowerCase();
    const existing = this.state.users.find((u) => u.email.toLowerCase() === email);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpChallenges.set(email, {
      email,
      code,
      role: existing?.role === 'admin' ? 'builder' : existing?.role ?? params.role,
      name:
        existing?.name ??
        (params.role === 'builder'
          ? 'Rathika Developers (Demo Workspace)'
          : 'Aravindh K (Demo Allottee)'),
      phone: existing?.phone ?? '90000 11111',
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    return { demoOtp: code, email };
  }

  public verifyOtpAndSignIn(params: {
    email: string;
    otp: string;
    role?: 'builder' | 'buyer';
  }): { user: UserAccount; token: string } | { error: string } {
    const email = params.email.trim().toLowerCase();
    const challenge = otpChallenges.get(email);
    if (!challenge || challenge.expiresAt < Date.now()) {
      return { error: 'OTP expired or not requested. Please request a fresh OTP.' };
    }
    if (challenge.code !== params.otp.trim()) {
      return { error: 'Invalid 6-digit OTP code.' };
    }
    otpChallenges.delete(email);

    let user = this.state.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      user = {
        id: `USR-${Date.now().toString(36).toUpperCase()}`,
        name: challenge.name,
        email,
        phone: challenge.phone,
        role: params.role || challenge.role,
        verified: true,
        twoFactorEnabled: false,
        createdAt: new Date().toISOString(),
        passwordHash: '',
        passwordSalt: '',
      };
      this.state.users.push(user);
    } else {
      user.verified = true;
    }

    const clean = this.sanitizeUser(user);
    this.addAuditLog({
      actorId: clean.id,
      actorName: clean.name,
      actorRole: clean.role,
      action: 'OTP_VERIFIED_SIGN_IN',
      details: `Verified demo OTP for ${clean.role} session.`,
    });
    return { user: clean, token: this.createSessionToken(clean) };
  }

  // Projects
  public getProjects(filters?: {
    q?: string;
    category?: string;
    stage?: string;
    district?: string;
    exemptionStatus?: string;
    maxPriceLakhs?: number;
    minPriceLakhs?: number;
    smallHouseOnly?: boolean;
  }): ProjectRecord[] {
    let list = this.state.projects;
    if (filters?.q) {
      const q = filters.q.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.projectName.toLowerCase().includes(q) ||
          p.promoterName.toLowerCase().includes(q) ||
          p.companyName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subType.toLowerCase().includes(q) ||
          p.bhkOrUnitType.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.registrationNumber.toLowerCase().includes(q) ||
          p.surveyNumber.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      );
    }
    if (filters?.category && filters.category !== 'All') {
      list = list.filter((p) => p.category === filters.category);
    }
    if (filters?.stage && filters.stage !== 'All') {
      list = list.filter((p) => p.stage === filters.stage);
    }
    if (filters?.district && filters.district !== 'All') {
      list = list.filter((p) => p.district === filters.district);
    }
    if (filters?.exemptionStatus && filters.exemptionStatus !== 'All') {
      list = list.filter((p) => p.exemption.status === filters.exemptionStatus);
    }
    if (typeof filters?.minPriceLakhs === 'number' && !Number.isNaN(filters.minPriceLakhs)) {
      list = list.filter((p) => p.priceLakhs >= filters.minPriceLakhs!);
    }
    if (typeof filters?.maxPriceLakhs === 'number' && !Number.isNaN(filters.maxPriceLakhs)) {
      list = list.filter((p) => p.priceLakhs <= filters.maxPriceLakhs!);
    }
    if (filters?.smallHouseOnly) {
      list = list.filter((p) => p.category === 'Independent House' && p.areaSqFt < 500);
    }
    return list;
  }

  public getProjectById(id: string): ProjectRecord | undefined {
    return this.state.projects.find((p) => p.id === id);
  }

  public createProject(
    actor: UserAccount,
    input: Partial<ProjectRecord>
  ): ProjectRecord {
    const idx = this.state.projects.length + 1;
    const id = `PROP-${String(idx).padStart(3, '0')}`;
    const category = input.category || 'Apartment';
    const landExtentSqm = Number(input.landExtentSqm) || 650;
    const totalUnits = Number(input.totalUnits) || 12;
    const areaSqFt = Number(input.areaSqFt) || 1100;
    const priceLakhs = Number(input.priceLakhs) || 68;
    const isPhasedDevelopment = Boolean(input.isPhasedDevelopment);
    const renovationOnlyNoSale = Boolean(input.renovationOnlyNoSale);

    const exemption = evaluateExemptionStatus({
      category,
      landExtentSqm,
      totalUnits,
      isPhasedDevelopment,
      renovationOnlyNoSale,
      areaSqFt,
    });

    const project: ProjectRecord = {
      id,
      isDemo: true,
      ownerUserId: actor.id,
      projectName: input.projectName?.trim() || `New Compliance Project #${idx}`,
      category,
      subType: input.subType || `${category} Prototype`,
      bhkOrUnitType: input.bhkOrUnitType || '2 BHK Residential',
      areaSqFt,
      carpetAreaSqFt: Number(input.carpetAreaSqFt) || Math.round(areaSqFt * 0.78),
      landExtentSqm,
      plotDimensions: input.plotDimensions,
      totalUnits,
      availableUnits: Number(input.availableUnits) || totalUnits,
      blocks: Number(input.blocks) || 1,
      floors: Number(input.floors) || 4,
      priceLakhs,
      priceDisplay:
        priceLakhs >= 100
          ? `₹${(priceLakhs / 100).toFixed(2)} Cr`
          : `₹${priceLakhs.toFixed(1)} Lakhs`,
      promoterName: input.promoterName?.trim() || actor.name,
      companyName: input.companyName?.trim() || `${actor.name} Realty (Prototype)`,
      promoterType: input.promoterType || 'Private Limited',
      maskedPan: input.maskedPan || 'AADCPXXXX9A',
      address: input.address?.trim() || 'Plot 10, OMR Corridor, Chennai',
      locality: input.locality?.trim() || 'Sholinganallur OMR',
      district: input.district?.trim() || 'Chennai',
      state: 'Tamil Nadu',
      pinCode: input.pinCode?.trim() || '600119',
      surveyNumber: input.surveyNumber?.trim() || `S.No. ${400 + idx}/1A`,
      coordinates: input.coordinates?.trim() || '12.9010° N, 80.2279° E',
      approvedParking: input.approvedParking || `${totalUnits} Stilt Slots`,
      planningApproval: input.planningApproval || 'Pending Planning Sanction',
      buildingApproval: input.buildingApproval || 'Pending Building Permit',
      nocDetails: input.nocDetails || 'Pending Statutory NOCs',
      isJdaProject: Boolean(input.isJdaProject),
      isPhasedDevelopment,
      renovationOnlyNoSale,
      registrationNumber:
        input.registrationNumber?.trim() ||
        `TN/DRAFT/${new Date().getFullYear()}/${String(idx).padStart(4, '0')}`,
      registrationDate: input.registrationDate || new Date().toISOString().slice(0, 10),
      registrationValidity: input.registrationValidity || '2029-12-31',
      expectedCompletion: input.expectedCompletion || '2028-12-31',
      actualProgressPercent: Number(input.actualProgressPercent) || 5,
      stage: input.stage || 'Pre-registration',
      exemption,
      milestones: [
        {
          id: `${id}-MS-1`,
          title: 'Land Title & Encumbrance Verification',
          stage: 'Pre-registration',
          targetDate: new Date().toISOString().slice(0, 10),
          status: 'In Progress',
        },
        {
          id: `${id}-MS-2`,
          title: 'TN Rule 3 Pre-Registration Dossier Assembly',
          stage: 'Registration submitted',
          targetDate: '2027-03-31',
          status: 'Scheduled',
        },
      ],
      editHistory: [
        {
          id: `${id}-EH-1`,
          timestamp: new Date().toISOString(),
          actorName: actor.name,
          actorRole: actor.role,
          fieldChanged: 'Project Created',
          previousValue: '—',
          newValue: `${category} · ${exemption.status}`,
        },
      ],
      imageVariant: (idx % 6) + 1,
      highlights: [
        `${areaSqFt} sq. ft. · ${landExtentSqm} sq. m. land`,
        `${totalUnits} total unit(s)`,
        `Prototype Status: ${exemption.status}`,
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.state.projects.unshift(project);

    // Seed initial separate financial account & compliance checks for the new project
    this.state.financialAccounts.push({
      projectId: id,
      bankName: 'Prototype Scheduled Bank',
      branchName: `${project.locality} Branch`,
      maskedAccountNumber: `XXXX-XXXX-${String(5000 + idx)}`,
      ifscMasked: 'TDMB000188',
      accountType: 'Separate Project Account — Sec 4(2)(l)(D)',
      totalCollectionsInr: 0,
      seventyPercentAllocatedInr: 0,
      withdrawnAmountInr: 0,
      certifiedExpenditureInr: 0,
      balanceRemainingInr: 0,
      engineerCertStatus: 'Pending',
      architectCertStatus: 'Pending',
      caCertStatus: 'Pending',
      lastUpdated: new Date().toISOString().slice(0, 10),
    });

    this.state.complianceChecks.push(
      {
        id: `${id}-CHK-1`,
        projectId: id,
        provision: 'Section 3(2)(a)',
        legalSource: 'Central Act',
        requirement: 'Statutory Applicability & Exemption Check (500 sq.m / 8 units)',
        evidenceSummary: `${exemption.status}: ${exemption.reason}`,
        lastCheckedDate: new Date().toISOString().slice(0, 10),
        status: exemption.status === 'Requires Legal Review' ? 'Requires Review' : 'Completed',
        responsibleRole: 'Promoter',
      },
      {
        id: `${id}-CHK-2`,
        projectId: id,
        provision: 'TN Rule 3(1)(a)-(i)',
        legalSource: 'TN Rules',
        requirement: 'Pre-Registration Dossier Upload & OCR Cross-Verification',
        evidenceSummary: 'Awaiting Promoter PAN, Land Title Deed, EC, and Approved Plan uploads',
        lastCheckedDate: new Date().toISOString().slice(0, 10),
        status: 'Pending',
        responsibleRole: 'Promoter',
        correctiveAction: 'Upload required TN Rule 3 documents in Document Management.',
      },
      {
        id: `${id}-CHK-3`,
        projectId: id,
        provision: 'Section 4(2)(l)(D) & TN Rule 5',
        legalSource: 'Central Act',
        requirement: '70% Separate Project Account & Withdrawal Certification',
        evidenceSummary: 'Account initialized; awaiting collections and Rule 5 certificates',
        lastCheckedDate: new Date().toISOString().slice(0, 10),
        status: 'Pending',
        responsibleRole: 'Promoter',
      }
    );

    this.state.disclosures.push({
      id: `${id}-DSC-1`,
      projectId: id,
      quarter: 'Q4 2026',
      bookedUnits: 0,
      totalUnits,
      constructionPercent: project.actualProgressPercent,
      approvalModifications: 'Initial project record created',
      section11Status: 'Pending',
      rule17PublicationRef: 'Not yet published (Pre-registration)',
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'PROJECT_CREATED',
      projectId: id,
      details: `Created ${project.projectName} (${project.category}, ${exemption.status}).`,
    });

    this.persist();
    return project;
  }

  public updateProject(
    actor: UserAccount,
    projectId: string,
    updates: Partial<ProjectRecord>
  ): ProjectRecord | { error: string } {
    const project = this.state.projects.find((p) => p.id === projectId);
    if (!project) return { error: 'Project not found.' };
    if (actor.role === 'buyer') {
      return { error: 'Buyers cannot edit promoter-controlled project records.' };
    }

    const trackedFields: (keyof ProjectRecord)[] = [
      'projectName',
      'stage',
      'surveyNumber',
      'landExtentSqm',
      'totalUnits',
      'actualProgressPercent',
      'planningApproval',
      'buildingApproval',
      'address',
      'district',
    ];

    trackedFields.forEach((field) => {
      if (updates[field] !== undefined && String(updates[field]) !== String(project[field])) {
        project.editHistory.unshift({
          id: `${projectId}-EH-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          timestamp: new Date().toISOString(),
          actorName: actor.name,
          actorRole: actor.role,
          fieldChanged: String(field),
          previousValue: String(project[field]),
          newValue: String(updates[field]),
        });
      }
    });

    Object.assign(project, updates, { updatedAt: new Date().toISOString() });
    project.exemption = evaluateExemptionStatus({
      category: project.category,
      landExtentSqm: Number(project.landExtentSqm),
      totalUnits: Number(project.totalUnits),
      isPhasedDevelopment: project.isPhasedDevelopment,
      renovationOnlyNoSale: project.renovationOnlyNoSale,
      areaSqFt: Number(project.areaSqFt),
    });

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'PROJECT_UPDATED',
      projectId,
      details: `Updated project details; exemption status = ${project.exemption.status}.`,
    });
    this.persist();
    return project;
  }

  // Workspace bundle for a specific project
  public getProjectWorkspace(projectId: string, actor?: UserAccount | null) {
    const project = this.getProjectById(projectId);
    if (!project) return null;

    // Role-based filtering: Buyers see Buyer Documents + public non-sensitive Promoter/Approval & masked DEMO PAN previews (never private unmasked financial statements)
    let docs = this.state.documents.filter((d) => d.projectId === projectId);
    if (actor?.role === 'buyer') {
      docs = docs.filter(
        (d) =>
          d.domainCategory === 'Buyer Document' ||
          Boolean(d.isPanDemo) ||
          d.documentType === 'Approved Plan & Building Approval' ||
          d.documentType === 'NOCs & Approved Parking Details' ||
          d.documentType === 'Land Title Deed' ||
          d.documentType === 'Encumbrance Certificate'
      );
    }

    return {
      project,
      documents: docs,
      financialAccount: this.state.financialAccounts.find((f) => f.projectId === projectId) || null,
      financialTransactions: this.state.financialTransactions.filter((t) => t.projectId === projectId),
      buyerPayments: this.state.buyerPayments.filter((b) => b.projectId === projectId),
      complianceChecks: this.state.complianceChecks.filter((c) => c.projectId === projectId),
      riskAlerts: this.state.riskAlerts.filter((r) => r.projectId === projectId),
      disclosures: this.state.disclosures.filter((d) => d.projectId === projectId),
    };
  }

  public getDocumentById(docId: string): DocumentRecord | undefined {
    return this.state.documents.find((d) => d.id === docId);
  }

  public uploadAndVerifyDocument(
    actor: UserAccount,
    input: {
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
    }
  ): { document: DocumentRecord; generatedRisk?: RiskAlertRecord } | { error: string } {
    const project = this.getProjectById(input.projectId);
    if (!project) return { error: 'Project not found.' };
    if (actor.role === 'buyer' && input.domainCategory !== 'Buyer Document') {
      return { error: 'Buyers can only upload Buyer Documents / Payment Receipts.' };
    }

    const allowedMimes = ['application/pdf', 'image/png', 'image/jpeg', 'text/plain'];
    if (!allowedMimes.includes(input.mimeType)) {
      return { error: 'Unsupported file type. Upload PDF, PNG, JPG, or TXT.' };
    }
    if (input.fileSizeKb <= 0 || input.fileSizeKb > 15360) {
      return { error: 'File size must be between 1 KB and 15 MB.' };
    }

    const existingSameType = this.state.documents.find(
      (d) => d.projectId === input.projectId && d.documentType === input.documentType
    );

    const prevHash = existingSameType
      ? existingSameType.hash
      : sha256Hex(`${input.projectId}-${input.documentType}-genesis`);
    const newHash = sha256Hex(`${input.fileName}|${input.ocrRawText}|${Date.now()}`);

    // Cross-verification against project master record
    const norm = (s: string) => s.trim().toLowerCase();
    const promoterMatch =
      norm(input.extractedFields.promoterName) === norm(project.promoterName) ||
      norm(input.extractedFields.promoterName).includes(norm(project.promoterName.split(' ')[0]));
    const surveyMatch =
      norm(input.extractedFields.surveyNumber) === norm(project.surveyNumber) ||
      norm(input.extractedFields.surveyNumber) === 'not detected';
    const hasUnreadable = input.ocrRawText.trim().length < 25;

    const crossChecks = [
      {
        field: 'Promoter Name',
        documentValue: input.extractedFields.promoterName || 'Not Detected',
        projectRecordValue: project.promoterName,
        matched: promoterMatch,
        note: promoterMatch ? 'Matched against project promoter' : 'Promoter name differs from project record',
      },
      {
        field: 'Survey Number',
        documentValue: input.extractedFields.surveyNumber || 'Not Detected',
        projectRecordValue: project.surveyNumber,
        matched: surveyMatch && norm(input.extractedFields.surveyNumber) !== 'not detected',
        note:
          norm(input.extractedFields.surveyNumber) === 'not detected'
            ? 'Survey number missing in OCR text'
            : surveyMatch
            ? 'Matched against project survey parcel'
            : 'Survey number mismatch detected against project record',
      },
      {
        field: 'Land Extent',
        documentValue: input.extractedFields.landExtent || 'Not Detected',
        projectRecordValue: `${project.landExtentSqm} sq. m.`,
        matched:
          norm(input.extractedFields.landExtent).includes(String(project.landExtentSqm)) ||
          norm(input.extractedFields.landExtent) === 'not detected',
        note: 'Land extent cross-check',
      },
    ];

    const mismatchAlerts: string[] = [];
    const missingInfoAlerts: string[] = [];

    if (!promoterMatch) {
      mismatchAlerts.push(
        `Promoter name "${input.extractedFields.promoterName}" does not match "${project.promoterName}".`
      );
    }
    if (!surveyMatch) {
      mismatchAlerts.push(
        `Survey number "${input.extractedFields.surveyNumber}" conflicts with master record "${project.surveyNumber}".`
      );
    }
    if (norm(input.extractedFields.surveyNumber) === 'not detected') {
      missingInfoAlerts.push('Survey number could not be detected in document text.');
    }

    let outcome: DocumentRecord['verificationOutcome'] = 'Passed configured checks';
    if (hasUnreadable) {
      outcome = 'Unreadable document';
      missingInfoAlerts.push('Document text below minimum readability threshold.');
    } else if (mismatchAlerts.length > 0) {
      outcome = 'Potential mismatch';
    } else if (missingInfoAlerts.length > 0) {
      outcome = 'Missing information';
    }

    const now = new Date().toISOString();
    const docId = existingSameType
      ? existingSameType.id
      : `${input.projectId}-DOC-${Date.now().toString(36).toUpperCase()}`;

    const newVersionNum = existingSameType ? existingSameType.versions.length + 1 : 1;
    const versionEntry = {
      version: newVersionNum,
      uploadedAt: now,
      uploadedBy: actor.name,
      fileName: input.fileName,
      fileHash: newHash,
      previousHash: prevHash,
      notes: input.correctiveForRiskId
        ? `Corrective upload for ${input.correctiveForRiskId}`
        : 'User uploaded and ran OCR cross-verification',
    };

    const docRecord: DocumentRecord = {
      id: docId,
      projectId: input.projectId,
      isDemo: true,
      title: input.title,
      documentType: input.documentType,
      domainCategory: input.domainCategory,
      classification: input.classification,
      legalReference: input.legalReference,
      issueDate: now.slice(0, 10),
      validityDate: '2028-12-31',
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeKb: input.fileSizeKb,
      verificationOutcome: outcome,
      extractedFields: input.extractedFields,
      ocrRawText: input.ocrRawText,
      crossChecks,
      mismatchAlerts,
      missingInfoAlerts,
      sampleDocumentBody: input.ocrRawText,
      hash: newHash,
      previousHash: prevHash,
      integrityVerified: true,
      versions: existingSameType ? [...existingSameType.versions, versionEntry] : [versionEntry],
      uploadedAt: now,
    };

    if (existingSameType) {
      const idx = this.state.documents.findIndex((d) => d.id === existingSameType.id);
      this.state.documents[idx] = docRecord;
    } else {
      this.state.documents.unshift(docRecord);
    }

    // Update related compliance check
    const check = this.state.complianceChecks.find(
      (c) =>
        c.projectId === input.projectId &&
        (c.provision.includes('Rule 3') || c.requirement.toLowerCase().includes('document'))
    );
    if (check) {
      check.lastCheckedDate = now.slice(0, 10);
      if (outcome === 'Passed configured checks') {
        check.status = 'Completed';
        check.evidenceSummary = `${input.documentType} verified (SHA-256 ${newHash.slice(0, 10)}...)`;
        check.correctiveAction = undefined;
      } else {
        check.status = 'Requires Review';
        check.evidenceSummary = `${input.documentType} flagged: ${outcome}`;
        check.correctiveAction = mismatchAlerts[0] || missingInfoAlerts[0];
      }
    }

    let generatedRisk: RiskAlertRecord | undefined;
    if (outcome !== 'Passed configured checks') {
      const l = 4;
      const im = outcome === 'Potential mismatch' ? 4 : 3;
      const score = l * im;
      generatedRisk = {
        id: `${input.projectId}-RSK-${Date.now().toString(36).toUpperCase()}`,
        projectId: input.projectId,
        title: `${outcome}: ${input.documentType}`,
        category: outcome === 'Potential mismatch' ? 'Document Mismatch' : 'Missing Document',
        provision: input.legalReference,
        evidence: mismatchAlerts[0] || missingInfoAlerts[0] || 'OCR check flagged discrepancy.',
        likelihood: l,
        impact: im,
        score,
        severity: classifyRisk(score),
        status: 'Open',
        assignedTo: project.promoterName,
        correctiveActionPlan: 'Review extracted OCR fields, upload corrected document, and re-verify.',
        radarAngleDeg: Math.floor(Math.random() * 360),
        createdAt: now,
      };
      this.state.riskAlerts.unshift(generatedRisk);
    } else if (input.correctiveForRiskId) {
      const targetRisk = this.state.riskAlerts.find((r) => r.id === input.correctiveForRiskId);
      if (targetRisk) {
        targetRisk.status = 'Resolved';
        targetRisk.correctiveDocumentId = docId;
        targetRisk.resolvedAt = now;
      }
    }

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'DOCUMENT_UPLOADED_AND_VERIFIED',
      projectId: input.projectId,
      details: `${input.documentType} (${outcome}) · Hash ${newHash.slice(0, 12)}...`,
    });

    this.persist();
    return { document: docRecord, generatedRisk };
  }

  public reviewDocumentByAdmin(
    actor: UserAccount,
    docId: string,
    decision: 'Passed configured checks' | 'Potential mismatch' | 'Requires human review',
    notes: string
  ): DocumentRecord | { error: string } {
    if (actor.role !== 'admin') return { error: 'Admin role required.' };
    const doc = this.state.documents.find((d) => d.id === docId);
    if (!doc) return { error: 'Document not found.' };
    doc.verificationOutcome = decision;
    doc.reviewedBy = actor.name;
    doc.reviewNotes = notes;
    if (decision === 'Passed configured checks') {
      doc.mismatchAlerts = [];
      doc.missingInfoAlerts = [];
      // Resolve matching risks on that project
      this.state.riskAlerts
        .filter((r) => r.projectId === doc.projectId && r.status !== 'Resolved')
        .forEach((r) => {
          if (r.provision.includes(doc.legalReference.split(' ')[0]) || r.category === 'Document Mismatch') {
            r.status = 'Resolved';
            r.resolvedAt = new Date().toISOString();
          }
        });
    }
    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: 'admin',
      action: 'ADMIN_DOCUMENT_REVIEW',
      projectId: doc.projectId,
      details: `Reviewed ${doc.title} -> ${decision}. Notes: ${notes}`,
    });
    this.persist();
    return doc;
  }

  public recordFinancialEntry(
    actor: UserAccount,
    input: {
      projectId: string;
      type: FinancialTransaction['type'];
      amountInr: number;
      reference: string;
      supportingCertificate?: string;
      description: string;
      certUpdates?: Partial<Pick<FinancialAccountRecord, 'engineerCertStatus' | 'architectCertStatus' | 'caCertStatus'>>;
    }
  ): { account: FinancialAccountRecord; transaction: FinancialTransaction } | { error: string } {
    if (actor.role === 'buyer') return { error: 'Buyers cannot modify builder project accounts.' };
    const acct = this.state.financialAccounts.find((f) => f.projectId === input.projectId);
    if (!acct) return { error: 'Financial account not found for project.' };

    const tx: FinancialTransaction = {
      id: `${input.projectId}-TX-${Date.now().toString(36).toUpperCase()}`,
      projectId: input.projectId,
      date: new Date().toISOString().slice(0, 10),
      type: input.type,
      amountInr: Number(input.amountInr),
      reference: input.reference,
      supportingCertificate: input.supportingCertificate,
      description: input.description,
    };
    this.state.financialTransactions.unshift(tx);

    if (input.type === 'Collection (70% Pool)') {
      acct.totalCollectionsInr += Math.round(tx.amountInr / 0.7);
      acct.seventyPercentAllocatedInr += tx.amountInr;
    } else if (input.type === 'Collection (30% Operating)') {
      acct.totalCollectionsInr += tx.amountInr;
    } else if (input.type === 'Certified Withdrawal') {
      acct.withdrawnAmountInr += tx.amountInr;
    } else if (input.type === 'Construction Expenditure') {
      acct.certifiedExpenditureInr += tx.amountInr;
    }

    if (input.certUpdates) {
      Object.assign(acct, input.certUpdates);
    }
    acct.balanceRemainingInr = Math.max(0, acct.seventyPercentAllocatedInr - acct.withdrawnAmountInr);
    acct.lastUpdated = new Date().toISOString().slice(0, 10);

    // Recompute financial compliance check
    const finCheck = this.state.complianceChecks.find(
      (c) => c.projectId === input.projectId && c.provision.includes('4(2)(l)(D)')
    );
    if (finCheck) {
      finCheck.lastCheckedDate = acct.lastUpdated;
      if (
        acct.withdrawnAmountInr <= acct.certifiedExpenditureInr &&
        acct.engineerCertStatus === 'Verified' &&
        acct.architectCertStatus === 'Verified' &&
        acct.caCertStatus === 'Verified'
      ) {
        finCheck.status = 'Completed';
        finCheck.evidenceSummary = '70% separate account & TN Rule 5 certificates reconciled.';
        finCheck.correctiveAction = undefined;
      } else {
        finCheck.status = 'Requires Review';
        finCheck.evidenceSummary = 'Withdrawals or certificates require reconciliation.';
      }
    }

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'FINANCIAL_RECORD_ADDED',
      projectId: input.projectId,
      details: `${input.type} ₹${tx.amountInr.toLocaleString('en-IN')} (${input.reference})`,
    });
    this.persist();
    return { account: acct, transaction: tx };
  }

  public recordBuyerPayment(
    actor: UserAccount,
    input: {
      projectId: string;
      unitNumber: string;
      installmentTitle: string;
      amountDueInr: number;
      amountPaidInr: number;
      receiptNumber: string;
      demandLetterRef?: string;
    }
  ): BuyerPaymentRecord | { error: string } {
    const project = this.getProjectById(input.projectId);
    if (!project) return { error: 'Project not found.' };

    const rec: BuyerPaymentRecord = {
      id: `${input.projectId}-BP-${Date.now().toString(36).toUpperCase()}`,
      projectId: input.projectId,
      buyerName: actor.name,
      unitNumber: input.unitNumber,
      installmentTitle: input.installmentTitle,
      dueDate: new Date().toISOString().slice(0, 10),
      paidDate: input.amountPaidInr > 0 ? new Date().toISOString().slice(0, 10) : undefined,
      amountDueInr: Number(input.amountDueInr),
      amountPaidInr: Number(input.amountPaidInr),
      receiptNumber: input.receiptNumber,
      demandLetterRef: input.demandLetterRef,
      reconciliationStatus:
        Number(input.amountPaidInr) >= Number(input.amountDueInr)
          ? 'Reconciled'
          : 'Pending Receipt',
    };
    this.state.buyerPayments.unshift(rec);
    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'BUYER_PAYMENT_LOGGED',
      projectId: input.projectId,
      details: `Logged buyer receipt ${rec.receiptNumber || 'pending'} for ₹${rec.amountPaidInr.toLocaleString('en-IN')}`,
    });
    this.persist();
    return rec;
  }

  public updateRiskAlertAction(
    actor: UserAccount,
    riskId: string,
    updates: {
      status?: RiskAlertRecord['status'];
      assignedTo?: string;
      correctiveActionPlan?: string;
      likelihood?: number;
      impact?: number;
    }
  ): RiskAlertRecord | { error: string } {
    if (actor.role === 'buyer') return { error: 'Buyers cannot modify promoter risk assignments.' };
    const risk = this.state.riskAlerts.find((r) => r.id === riskId);
    if (!risk) return { error: 'Risk alert not found.' };

    if (updates.status) risk.status = updates.status;
    if (updates.assignedTo) risk.assignedTo = updates.assignedTo;
    if (updates.correctiveActionPlan) risk.correctiveActionPlan = updates.correctiveActionPlan;
    if (updates.likelihood) risk.likelihood = Math.min(5, Math.max(1, updates.likelihood));
    if (updates.impact) risk.impact = Math.min(5, Math.max(1, updates.impact));

    risk.score = risk.likelihood * risk.impact;
    risk.severity = classifyRisk(risk.score);
    if (risk.status === 'Resolved') {
      risk.resolvedAt = new Date().toISOString();
    }

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'RISK_ALERT_UPDATED',
      projectId: risk.projectId,
      details: `Risk ${risk.id} status -> ${risk.status} (Score ${risk.score} · ${risk.severity})`,
    });
    this.persist();
    return risk;
  }

  public reverifyProjectCompliance(actor: UserAccount, projectId: string) {
    const project = this.getProjectById(projectId);
    if (!project) return null;
    const docs = this.state.documents.filter((d) => d.projectId === projectId);
    const checks = this.state.complianceChecks.filter((c) => c.projectId === projectId);
    const today = new Date().toISOString().slice(0, 10);

    const anyMismatch = docs.some((d) => d.verificationOutcome === 'Potential mismatch');
    const anyMissing = docs.some((d) => d.verificationOutcome === 'Missing information');
    checks.forEach((chk) => {
      chk.lastCheckedDate = today;
      if (chk.provision.includes('Rule 3')) {
        chk.status = anyMismatch ? 'Requires Review' : anyMissing ? 'Overdue' : 'Completed';
      }
    });

    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'COMPLIANCE_REVERIFIED',
      projectId,
      details: `Re-evaluated ${checks.length} compliance checks across ${docs.length} documents.`,
    });
    this.persist();
    return checks;
  }

  public addAmendmentSimulation(
    actor: UserAccount,
    input: Omit<AmendmentSimulation, 'id' | 'createdBy' | 'createdAt' | 'isDemo'>
  ): AmendmentSimulation | { error: string } {
    if (actor.role !== 'admin') return { error: 'Only Admin can create amendment simulations.' };
    const sim: AmendmentSimulation = {
      id: `SIM-${Date.now().toString(36).toUpperCase()}`,
      ...input,
      createdBy: actor.name,
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    this.state.amendmentSimulations.unshift(sim);
    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: 'admin',
      action: 'AMENDMENT_SIMULATION_CREATED',
      details: `Created DEMO simulation: ${sim.title}`,
    });
    this.persist();
    return sim;
  }

  public getAmendmentSimulations(): AmendmentSimulation[] {
    return this.state.amendmentSimulations;
  }

  public getDashboardSummary() {
    const totalProjects = this.state.projects.length;
    const activeProjects = this.state.projects.filter((p) => p.stage !== 'Handover').length;
    const completedChecks = this.state.complianceChecks.filter((c) => c.status === 'Completed').length;
    const pendingChecks = this.state.complianceChecks.filter((c) => c.status === 'Pending').length;
    const overdueChecks = this.state.complianceChecks.filter((c) => c.status === 'Overdue').length;
    const docsRequiringReview = this.state.documents.filter(
      (d) =>
        d.verificationOutcome === 'Potential mismatch' ||
        d.verificationOutcome === 'Missing information' ||
        d.verificationOutcome === 'Requires human review'
    ).length;
    const activeRiskAlerts = this.state.riskAlerts.filter((r) => r.status !== 'Resolved').length;
    const verifiedAccounts = this.state.financialAccounts.filter(
      (f) => f.caCertStatus === 'Verified' && f.engineerCertStatus === 'Verified'
    ).length;

    return {
      totalProjects,
      activeProjects,
      completedChecks,
      pendingChecks,
      overdueChecks,
      docsRequiringReview,
      activeRiskAlerts,
      verifiedFinancialAccounts: verifiedAccounts,
      totalFinancialAccounts: this.state.financialAccounts.length,
      recentAuditLogs: this.state.auditLogs.slice(0, 12),
    };
  }

  // Privacy, Consent, Grievances, Contact & Enquiries
  public getUserConsents(userId: string): ConsentRecord[] {
    return this.state.consentRecords.filter((c) => c.userId === userId);
  }

  public updateUserConsent(
    user: UserAccount,
    category: ConsentRecord['category'],
    choice: boolean
  ): ConsentRecord {
    const existing = this.state.consentRecords.find(
      (c) => c.userId === user.id && c.category === category
    );
    const now = new Date().toISOString();
    if (existing) {
      existing.choice = choice;
      existing.timestamp = now;
      if (!choice) existing.withdrawnAt = now;
      else existing.withdrawnAt = undefined;
      this.persist();
      return existing;
    }
    const created: ConsentRecord = {
      id: `CNS-${Date.now()}`,
      userId: user.id,
      category,
      version: 'DPDP-Proto-v1.0',
      choice,
      timestamp: now,
      withdrawnAt: choice ? undefined : now,
    };
    this.state.consentRecords.push(created);
    this.addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'CONSENT_UPDATED',
      details: `Updated ${category} consent -> ${choice}`,
    });
    this.persist();
    return created;
  }

  public submitGrievance(input: {
    userId?: string;
    name: string;
    email: string;
    category: string;
    description: string;
  }): GrievanceRecord {
    const rec: GrievanceRecord = {
      id: `GRV-${Date.now().toString(36).toUpperCase()}`,
      caseReference: `RT-DPDP-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: input.userId,
      name: input.name,
      email: input.email,
      category: input.category,
      description: input.description,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };
    this.state.grievances.unshift(rec);
    this.addAuditLog({
      actorId: input.userId || 'PUBLIC',
      actorName: input.name,
      actorRole: 'public',
      action: 'DPDP_GRIEVANCE_SUBMITTED',
      details: `Case ${rec.caseReference}: ${rec.category}`,
    });
    this.persist();
    return rec;
  }

  public getUserGrievances(user: UserAccount): GrievanceRecord[] {
    if (user.role === 'admin') return this.state.grievances;
    return this.state.grievances.filter(
      (g) => g.userId === user.id || g.email.toLowerCase() === user.email.toLowerCase()
    );
  }

  public requestAccountDeletion(user: UserAccount) {
    const target = this.state.users.find((u) => u.id === user.id);
    if (!target) return null;
    target.deletionRequestedAt = new Date().toISOString();
    this.addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'ACCOUNT_DELETION_REQUESTED',
      details: 'User submitted DPDP erasure / account closure request.',
    });
    this.persist();
    return this.sanitizeUser(target);
  }

  public updateProfile(user: UserAccount, name: string, phone: string, twoFactorEnabled?: boolean) {
    const target = this.state.users.find((u) => u.id === user.id);
    if (!target) return null;
    if (name.trim()) target.name = name.trim();
    if (phone.trim()) target.phone = phone.trim();
    if (typeof twoFactorEnabled === 'boolean') target.twoFactorEnabled = twoFactorEnabled;
    this.persist();
    return this.sanitizeUser(target);
  }

  public exportPersonalData(user: UserAccount) {
    return {
      exportedAt: new Date().toISOString(),
      notice: 'RERA TRACK DPDP Personal Data Export (Academic Prototype)',
      account: user,
      consents: this.getUserConsents(user.id),
      grievances: this.getUserGrievances(user),
    };
  }

  public submitBuyerEnquiry(input: Omit<BuyerEnquiry, 'id' | 'createdAt'>): BuyerEnquiry {
    const enq: BuyerEnquiry = {
      id: `ENQ-${Date.now().toString(36).toUpperCase()}`,
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.state.enquiries.unshift(enq);
    this.persist();
    return enq;
  }

  public submitContactMessage(input: Omit<ContactMessage, 'id' | 'createdAt'>): ContactMessage {
    const msg: ContactMessage = {
      id: `MSG-${Date.now().toString(36).toUpperCase()}`,
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.state.contactMessages.unshift(msg);
    this.persist();
    return msg;
  }

  // Admin endpoints data
  public getAdminOverview() {
    return {
      users: this.state.users.map((u) => this.sanitizeUser(u)),
      flaggedDocuments: this.state.documents.filter(
        (d) =>
          d.verificationOutcome !== 'Passed configured checks'
      ),
      openRisks: this.state.riskAlerts.filter((r) => r.status !== 'Resolved').slice(0, 60),
      auditLogs: this.state.auditLogs.slice(0, 100),
      grievances: this.state.grievances,
      enquiriesCount: this.state.enquiries.length,
      contactMessagesCount: this.state.contactMessages.length,
    };
  }

  public updateUserRoleByAdmin(
    actor: UserAccount,
    targetUserId: string,
    newRole: UserRole
  ): UserAccount | { error: string } {
    if (actor.role !== 'admin') return { error: 'Admin access required.' };
    const target = this.state.users.find((u) => u.id === targetUserId);
    if (!target) return { error: 'User not found.' };
    target.role = newRole;
    this.addAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: 'admin',
      action: 'ADMIN_ROLE_CHANGED',
      details: `Changed ${target.email} role to ${newRole}`,
    });
    this.persist();
    return this.sanitizeUser(target);
  }
}

export const store = new ReraTrackStore();
