import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { REGULATORY_PROVISIONS } from './shared/legalFramework';
import { UserAccount } from './shared/types';
import { analyzeOcrDocumentWithAi, runRegulatoryAssistantQuery } from './server/geminiService';
import { store } from './server/store';

interface AuthedRequest extends Request {
  user?: UserAccount | null;
}

const PORT = 3000;

// Simple in-memory sliding-window rate limiter for auth & AI routes
const rateBucket = new Map<string, number[]>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const history = (rateBucket.get(key) || []).filter((t) => now - t < windowMs);
    if (history.length >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    history.push(now);
    rateBucket.set(key, history);
    next();
  };
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : undefined;
  req.user = store.verifySessionToken(token);
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  next();
}

function requireRoles(...roles: UserAccount['role'][]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access restricted. Required role: ${roles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));
  app.use(attachUser);

  // Security headers (preserve iframe embed compatibility for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', prototype: 'RERA TRACK', timestamp: new Date().toISOString() });
  });

  // Auth routes
  app.get('/api/auth/admin-status', (_req, res) => {
    res.json({ claimed: store.isAdminClaimed() });
  });

  app.post('/api/auth/admin-claim', rateLimit(10, 60_000), (req, res) => {
    const { passcode } = req.body || {};
    const result = store.claimAdminAccount(String(passcode || ''));
    if ('error' in result) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  app.post('/api/auth/register', rateLimit(15, 60_000), (req, res) => {
    const body = req.body || {};
    if (!body.name || !body.email || !body.phone || !body.password) {
      res.status(400).json({ error: 'Name, email, phone, and password are required.' });
      return;
    }
    const role = body.role === 'buyer' ? 'buyer' : 'builder';
    const result = store.registerUser({
      name: String(body.name),
      email: String(body.email),
      phone: String(body.phone),
      password: String(body.password),
      role,
      acceptedTerms: Boolean(body.acceptedTerms),
      acceptedPrivacy: Boolean(body.acceptedPrivacy),
      optionalAnalytics: Boolean(body.optionalAnalytics),
      optionalCommunications: Boolean(body.optionalCommunications),
    });
    if ('error' in result) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  app.post('/api/auth/login', rateLimit(20, 60_000), (req, res) => {
    const body = req.body || {};
    const result = store.loginWithPassword({
      email: String(body.email || ''),
      password: String(body.password || ''),
      role: body.role,
    });
    if ('error' in result) {
      res.status(401).json(result);
      return;
    }
    res.json(result);
  });

  app.post('/api/auth/request-otp', rateLimit(20, 60_000), (req, res) => {
    const body = req.body || {};
    const email = String(body.email || '').trim();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email is required for Demo OTP.' });
      return;
    }
    const role = body.role === 'buyer' ? 'buyer' : 'builder';
    const out = store.requestDemoOtp({ email, role });
    res.json(out);
  });

  app.post('/api/auth/verify-otp', rateLimit(20, 60_000), (req, res) => {
    const body = req.body || {};
    const result = store.verifyOtpAndSignIn({
      email: String(body.email || ''),
      otp: String(body.otp || ''),
      role: body.role === 'buyer' ? 'buyer' : body.role === 'builder' ? 'builder' : undefined,
    });
    if ('error' in result) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.user });
  });

  // Dashboard
  app.get('/api/dashboard/summary', (_req, res) => {
    res.json(store.getDashboardSummary());
  });

  // Projects (public search directory for 100 DEMO properties + authenticated mutations)
  app.get('/api/projects', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const stage = typeof req.query.stage === 'string' ? req.query.stage : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district : undefined;
    const exemptionStatus =
      typeof req.query.exemptionStatus === 'string' ? req.query.exemptionStatus : undefined;
    const minPriceLakhs =
      typeof req.query.minPriceLakhs === 'string' && req.query.minPriceLakhs !== ''
        ? Number(req.query.minPriceLakhs)
        : undefined;
    const maxPriceLakhs =
      typeof req.query.maxPriceLakhs === 'string' && req.query.maxPriceLakhs !== ''
        ? Number(req.query.maxPriceLakhs)
        : undefined;
    const smallHouseOnly = req.query.smallHouseOnly === 'true';

    const items = store.getProjects({
      q,
      category,
      stage,
      district,
      exemptionStatus,
      minPriceLakhs,
      maxPriceLakhs,
      smallHouseOnly,
    });
    res.json({ total: items.length, projects: items });
  });

  app.post('/api/projects', requireRoles('builder', 'admin'), (req: AuthedRequest, res) => {
    const created = store.createProject(req.user!, req.body || {});
    res.status(201).json({ project: created });
  });

  app.patch('/api/projects/:id', requireRoles('builder', 'admin'), (req: AuthedRequest, res) => {
    const updated = store.updateProject(req.user!, String(req.params.id), req.body || {});
    if ('error' in updated) {
      res.status(400).json(updated);
      return;
    }
    res.json({ project: updated });
  });

  app.get('/api/projects/:id/workspace', (req: AuthedRequest, res) => {
    const workspace = store.getProjectWorkspace(String(req.params.id), req.user);
    if (!workspace) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json(workspace);
  });

  // Document inspection & OCR
  app.get('/api/documents/:docId', (req: AuthedRequest, res) => {
    const doc = store.getDocumentById(String(req.params.docId));
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    // Enforce buyer restriction on internal promoter financial statements unless demo public
    if (
      req.user?.role === 'buyer' &&
      doc.domainCategory === 'Financial Document'
    ) {
      res.status(403).json({
        error: 'Private promoter bank statements and Rule 5 certificates are restricted to Promoter & Admin roles.',
      });
      return;
    }
    const project = store.getProjectById(doc.projectId);
    res.json({ document: doc, project });
  });

  app.post('/api/documents/ocr-preview', requireAuth, rateLimit(20, 60_000), async (req: AuthedRequest, res) => {
    const { projectId, documentType, rawText } = req.body || {};
    const project = store.getProjectById(String(projectId || ''));
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const analysis = await analyzeOcrDocumentWithAi({
      rawText: String(rawText || ''),
      documentType: String(documentType || 'Land Title Deed'),
      project,
    });
    res.json(analysis);
  });

  app.post('/api/documents/upload', requireAuth, (req: AuthedRequest, res) => {
    const body = req.body || {};
    if (!body.projectId || !body.documentType || !body.fileName || !body.ocrRawText) {
      res.status(400).json({ error: 'Project ID, document type, file name, and extracted text are required.' });
      return;
    }
    const result = store.uploadAndVerifyDocument(req.user!, {
      projectId: String(body.projectId),
      title: String(body.title || body.documentType),
      documentType: String(body.documentType),
      domainCategory: body.domainCategory || 'Promoter Document',
      classification: body.classification || 'Statutory requirement',
      legalReference: String(body.legalReference || 'TN Rule 3'),
      fileName: String(body.fileName),
      mimeType: String(body.mimeType || 'application/pdf'),
      fileSizeKb: Number(body.fileSizeKb) || 180,
      ocrRawText: String(body.ocrRawText),
      extractedFields: body.extractedFields || {
        projectName: '',
        promoterName: '',
        surveyNumber: '',
        landExtent: '',
        dates: '',
        registrationNumber: '',
        address: '',
      },
      correctiveForRiskId: body.correctiveForRiskId ? String(body.correctiveForRiskId) : undefined,
    });
    if ('error' in result) {
      res.status(403).json(result);
      return;
    }
    res.status(201).json(result);
  });

  // Financial Compliance
  app.post('/api/financial/entry', requireRoles('builder', 'admin'), (req: AuthedRequest, res) => {
    const body = req.body || {};
    if (!body.projectId || !body.type || !body.amountInr) {
      res.status(400).json({ error: 'Project ID, transaction type, and amount are required.' });
      return;
    }
    const out = store.recordFinancialEntry(req.user!, {
      projectId: String(body.projectId),
      type: body.type,
      amountInr: Number(body.amountInr),
      reference: String(body.reference || `REF-${Date.now()}`),
      supportingCertificate: body.supportingCertificate ? String(body.supportingCertificate) : undefined,
      description: String(body.description || 'Recorded project financial entry'),
      certUpdates: body.certUpdates,
    });
    if ('error' in out) {
      res.status(400).json(out);
      return;
    }
    res.status(201).json(out);
  });

  app.post('/api/financial/buyer-payment', requireAuth, (req: AuthedRequest, res) => {
    const body = req.body || {};
    if (!body.projectId || !body.unitNumber || !body.installmentTitle) {
      res.status(400).json({ error: 'Project ID, unit number, and installment title are required.' });
      return;
    }
    const out = store.recordBuyerPayment(req.user!, {
      projectId: String(body.projectId),
      unitNumber: String(body.unitNumber),
      installmentTitle: String(body.installmentTitle),
      amountDueInr: Number(body.amountDueInr) || 0,
      amountPaidInr: Number(body.amountPaidInr) || 0,
      receiptNumber: String(body.receiptNumber || ''),
      demandLetterRef: body.demandLetterRef ? String(body.demandLetterRef) : undefined,
    });
    if ('error' in out) {
      res.status(400).json(out);
      return;
    }
    res.status(201).json({ payment: out });
  });

  // Compliance & Risks
  app.post('/api/compliance/:projectId/reverify', requireRoles('builder', 'admin'), (req: AuthedRequest, res) => {
    const checks = store.reverifyProjectCompliance(req.user!, String(req.params.projectId));
    if (!checks) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ complianceChecks: checks });
  });

  app.patch('/api/risks/:riskId', requireRoles('builder', 'admin'), (req: AuthedRequest, res) => {
    const updated = store.updateRiskAlertAction(req.user!, String(req.params.riskId), req.body || {});
    if ('error' in updated) {
      res.status(400).json(updated);
      return;
    }
    res.json({ riskAlert: updated });
  });

  // Legal library & Amendment simulator
  app.get('/api/legal/provisions', (_req, res) => {
    res.json({ provisions: REGULATORY_PROVISIONS });
  });

  app.get('/api/legal/amendments', (_req, res) => {
    res.json({ simulations: store.getAmendmentSimulations() });
  });

  app.post('/api/legal/amendments', requireRoles('admin'), (req: AuthedRequest, res) => {
    const body = req.body || {};
    if (!body.title || !body.hypotheticalChange) {
      res.status(400).json({ error: 'Title and hypothetical change description are required.' });
      return;
    }
    const sim = store.addAmendmentSimulation(req.user!, {
      title: String(body.title),
      hypotheticalChange: String(body.hypotheticalChange),
      affectedRules: Array.isArray(body.affectedRules) ? body.affectedRules : ['TN Rule 3'],
      affectedDocuments: Array.isArray(body.affectedDocuments) ? body.affectedDocuments : ['Approved Plan'],
      affectedProjectCategories: Array.isArray(body.affectedProjectCategories)
        ? body.affectedProjectCategories
        : ['Apartment'],
      complianceImpact: String(body.complianceImpact || 'Requires updated checklist verification.'),
      suggestedWorkflowChanges: Array.isArray(body.suggestedWorkflowChanges)
        ? body.suggestedWorkflowChanges
        : ['Update OCR check rule'],
    });
    if ('error' in sim) {
      res.status(403).json(sim);
      return;
    }
    res.status(201).json({ simulation: sim });
  });

  // AI Regulatory Assistant
  app.post('/api/ai/assistant', rateLimit(25, 60_000), async (req: AuthedRequest, res) => {
    const { question, projectId } = req.body || {};
    if (!question || String(question).trim().length < 2) {
      res.status(400).json({ error: 'Please enter a regulatory question.' });
      return;
    }
    const workspace = projectId
      ? store.getProjectWorkspace(String(projectId), req.user)
      : null;
    const complianceSummary = workspace
      ? `${workspace.complianceChecks.filter((c) => c.status === 'Completed').length}/${workspace.complianceChecks.length} checks completed`
      : undefined;
    const riskSummary = workspace
      ? `${workspace.riskAlerts.filter((r) => r.status !== 'Resolved').length} active risks`
      : undefined;

    const result = await runRegulatoryAssistantQuery({
      question: String(question),
      role: req.user?.role ?? 'public',
      project: workspace?.project,
      complianceSummary,
      riskSummary,
    });
    res.json(result);
  });

  // Privacy, Consent, Grievance & Profile
  app.get('/api/privacy/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      consents: store.getUserConsents(req.user!.id),
      grievances: store.getUserGrievances(req.user!),
    });
  });

  app.post('/api/privacy/consent', requireAuth, (req: AuthedRequest, res) => {
    const { category, choice } = req.body || {};
    const valid = ['terms_acceptance', 'privacy_notice', 'optional_analytics', 'optional_communications'];
    if (!valid.includes(category)) {
      res.status(400).json({ error: 'Invalid consent category.' });
      return;
    }
    const record = store.updateUserConsent(req.user!, category, Boolean(choice));
    res.json({ consent: record });
  });

  app.post('/api/privacy/grievance', (req: AuthedRequest, res) => {
    const { name, email, category, description } = req.body || {};
    if (!name || !email || !description) {
      res.status(400).json({ error: 'Name, email, and description are required.' });
      return;
    }
    const grievance = store.submitGrievance({
      userId: req.user?.id,
      name: String(name),
      email: String(email),
      category: String(category || 'DPDP Rights & Data Query'),
      description: String(description),
    });
    res.status(201).json({ grievance });
  });

  app.post('/api/privacy/deletion-request', requireAuth, (req: AuthedRequest, res) => {
    const user = store.requestAccountDeletion(req.user!);
    res.json({ user, message: 'Erasure / account closure request recorded under DPDP controls.' });
  });

  app.patch('/api/privacy/profile', requireAuth, (req: AuthedRequest, res) => {
    const { name, phone, twoFactorEnabled } = req.body || {};
    const user = store.updateProfile(req.user!, String(name || ''), String(phone || ''), twoFactorEnabled);
    res.json({ user });
  });

  app.get('/api/privacy/export', requireAuth, (req: AuthedRequest, res) => {
    res.json(store.exportPersonalData(req.user!));
  });

  // Public Enquiry & Contact Form
  app.post('/api/public/enquiry', (req, res) => {
    const { projectId, name, email, phone, message } = req.body || {};
    if (!projectId || !name || !email || !message) {
      res.status(400).json({ error: 'All enquiry fields are required.' });
      return;
    }
    const enquiry = store.submitBuyerEnquiry({
      projectId: String(projectId),
      name: String(name),
      email: String(email),
      phone: String(phone || ''),
      message: String(message),
    });
    res.status(201).json({ enquiry });
  });

  app.post('/api/public/contact', (req, res) => {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !subject || !message) {
      res.status(400).json({ error: 'All contact fields are required.' });
      return;
    }
    const saved = store.submitContactMessage({
      name: String(name),
      email: String(email),
      subject: String(subject),
      message: String(message),
    });
    res.status(201).json({ confirmationId: saved.id });
  });

  // Admin Module (strictly Admin role)
  app.get('/api/admin/overview', requireRoles('admin'), (_req, res) => {
    res.json(store.getAdminOverview());
  });

  app.patch('/api/admin/users/:userId/role', requireRoles('admin'), (req: AuthedRequest, res) => {
    const { role } = req.body || {};
    if (!['builder', 'buyer', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role.' });
      return;
    }
    const out = store.updateUserRoleByAdmin(req.user!, String(req.params.userId), role);
    if ('error' in out) {
      res.status(404).json(out);
      return;
    }
    res.json({ user: out });
  });

  app.post('/api/admin/documents/:docId/review', requireRoles('admin'), (req: AuthedRequest, res) => {
    const { decision, notes } = req.body || {};
    const out = store.reviewDocumentByAdmin(
      req.user!,
      String(req.params.docId),
      decision || 'Passed configured checks',
      String(notes || 'Reviewed by Platform Administrator')
    );
    if ('error' in out) {
      res.status(400).json(out);
      return;
    }
    res.json({ document: out });
  });

  // Vite middleware in development, static dist in production
  const distPath = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RERA TRACK full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RERA TRACK server:', err);
  process.exit(1);
});
