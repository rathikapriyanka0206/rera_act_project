import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, History, Lock, Plus, Save } from 'lucide-react';
import { ProjectRecord, ProjectStage, PropertyCategory, UserAccount } from '../../../shared/types';
import { api } from '../../utils/api';
import { ArchitecturalBlueprintVisual, PropertyVisualGallery } from '../Visuals';

type SubTab =
  | 'overview'
  | 'create'
  | 'basic'
  | 'promoter'
  | 'land'
  | 'config'
  | 'approvals'
  | 'registration'
  | 'lifecycle'
  | 'milestones'
  | 'history';

const STAGES: ProjectStage[] = [
  'Pre-registration',
  'Registration submitted',
  'Registered',
  'Construction',
  'Completion',
  'Handover',
];

export const ProjectManagementView: React.FC<{
  user: UserAccount;
  project: ProjectRecord;
  onProjectCreated: (project: ProjectRecord) => void;
  onProjectUpdated: (project: ProjectRecord) => void;
  onNextModule: () => void;
}> = ({ user, project, onProjectCreated, onProjectUpdated, onNextModule }) => {
  const [subTab, setSubTab] = useState<SubTab>('overview');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const canEdit = user.role !== 'buyer';

  // Edit draft synced when project switches
  const [editDraft, setEditDraft] = useState({
    projectName: project.projectName,
    address: project.address,
    district: project.district,
    pinCode: project.pinCode,
    surveyNumber: project.surveyNumber,
    landExtentSqm: project.landExtentSqm,
    totalUnits: project.totalUnits,
    blocks: project.blocks,
    floors: project.floors,
    approvedParking: project.approvedParking,
    planningApproval: project.planningApproval,
    buildingApproval: project.buildingApproval,
    nocDetails: project.nocDetails,
    stage: project.stage,
    actualProgressPercent: project.actualProgressPercent,
  });

  React.useEffect(() => {
    setEditDraft({
      projectName: project.projectName,
      address: project.address,
      district: project.district,
      pinCode: project.pinCode,
      surveyNumber: project.surveyNumber,
      landExtentSqm: project.landExtentSqm,
      totalUnits: project.totalUnits,
      blocks: project.blocks,
      floors: project.floors,
      approvedParking: project.approvedParking,
      planningApproval: project.planningApproval,
      buildingApproval: project.buildingApproval,
      nocDetails: project.nocDetails,
      stage: project.stage,
      actualProgressPercent: project.actualProgressPercent,
    });
    setNotice(null);
    setErr(null);
  }, [project.id]);

  // Create New Project form
  const [newForm, setNewForm] = useState({
    projectName: '',
    category: 'Apartment' as PropertyCategory,
    bhkOrUnitType: '2 BHK Residential',
    areaSqFt: 1120,
    landExtentSqm: 780,
    totalUnits: 16,
    blocks: 1,
    floors: 4,
    priceLakhs: 72,
    promoterName: user.name,
    companyName: `${user.name} Estates (Prototype)`,
    address: 'Plot 24, Medavakkam Main Road',
    locality: 'Medavakkam',
    district: 'Chennai',
    pinCode: '600100',
    surveyNumber: 'S.No. 318/4B',
    isJdaProject: false,
    isPhasedDevelopment: false,
    renovationOnlyNoSale: false,
    stage: 'Pre-registration' as ProjectStage,
  });

  const handleSaveUpdates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setErr(null);
    setNotice(null);
    try {
      const res = await api.updateProject(project.id, editDraft);
      onProjectUpdated(res.project);
      setNotice('Project record updated and Section 3(2)(a) applicability re-evaluated.');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setErr(null);
    try {
      const res = await api.createProject(newForm);
      onProjectCreated(res.project);
      setSubTab('overview');
      setNotice(
        `Created ${res.project.projectName} (${res.project.id}). Proceed to Regulatory Intelligence to view applicable Central Act & TN Rules.`
      );
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Failed to create project');
    } finally {
      setSaving(false);
    }
  };

  const subTabs: { id: SubTab; label: string }[] = [
    { id: 'overview', label: '1. Overview' },
    ...(canEdit ? [{ id: 'create' as SubTab, label: '2. Create New Project' }] : []),
    { id: 'basic', label: '3. Basic Info' },
    { id: 'promoter', label: '4. Promoter Info' },
    { id: 'land', label: '5. Land Details' },
    { id: 'config', label: '6. Configuration' },
    { id: 'approvals', label: '7. Approvals' },
    { id: 'registration', label: '8. Registration' },
    { id: 'lifecycle', label: '9. Lifecycle' },
    { id: 'milestones', label: '10. Milestones' },
    { id: 'history', label: '11. Edit History' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646A72]">
            Module 1 · Central Act Sec 3–7 & TN Rules 2–8 · Not an official TNRERA registration
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2024]">
            Project Management — {project.projectName}
          </h1>
        </div>
        <button
          type="button"
          onClick={onNextModule}
          className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
        >
          Next Step: Regulatory Intelligence <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {!canEdit && (
        <div className="flex items-center gap-2 border border-[#1C2024] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#646A72]">
          <Lock className="h-4 w-4 text-[#9A6300] shrink-0" />
          Buyer / Allottee Read-Only Mode: Buyers can inspect project records and milestones, while promoter-controlled fields remain locked.
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs text-[#1B663E] font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
        </div>
      )}
      {err && (
        <div className="border border-[#8E2800] bg-[#8E2800]/10 p-3 text-xs text-[#8E2800] font-medium">
          {err}
        </div>
      )}

      {/* Subsections bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#DCD8D0] pb-3">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap ${
              subTab === t.id
                ? 'bg-[#1C2024] text-white font-semibold'
                : 'border border-[#DCD8D0] bg-[#FFFFFF] text-[#646A72] hover:border-[#1C2024] hover:text-[#1C2024]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <ArchitecturalBlueprintVisual project={project} />
            <PropertyVisualGallery project={project} />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3 text-xs">
              <h2 className="font-display text-lg font-bold text-[#1C2024] border-b border-[#DCD8D0] pb-2">
                Project Workspace Summary (DEMO)
              </h2>
              <dl className="space-y-2.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Project ID</dt>
                  <dd className="font-mono font-semibold text-[#1C2024]">{project.id}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Category / Type</dt>
                  <dd className="text-[#1C2024]">{project.category} · {project.subType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Promoter</dt>
                  <dd className="text-right font-medium text-[#1C2024]">{project.companyName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Location</dt>
                  <dd className="text-right text-[#1C2024]">{project.locality}, {project.district}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Survey & Land Extent</dt>
                  <dd className="font-mono text-right text-[#1C2024]">{project.surveyNumber} · {project.landExtentSqm} sq.m</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#646A72]">Stage & Physical Progress</dt>
                  <dd className="font-mono text-[#1C2024]">{project.stage} ({project.actualProgressPercent}%)</dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-[#DCD8D0] pt-2">
                  <dt className="text-[#646A72]">Sec 3(2)(a) Applicability</dt>
                  <dd className="font-semibold text-[#9A6300] text-right">{project.exemption.status}</dd>
                </div>
              </dl>
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() => setSubTab('create')}
                className="w-full inline-flex items-center justify-center gap-2 border-2 border-[#1C2024] bg-[#FFFFFF] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1C2024] hover:border-[#8E2800] hover:text-[#8E2800]"
              >
                <Plus className="h-4 w-4 text-[#8E2800]" /> Create Another New Project
              </button>
            )}
          </div>
        </div>
      )}

      {subTab === 'create' && canEdit && (
        <form onSubmit={handleCreateProject} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-4">
          <div className="font-display text-xl font-bold text-[#1C2024]">
            Create New Project (Prototype Compliance Onboarding)
          </div>
          <p className="text-xs text-[#646A72]">
            Creating a project here stores a prototype workspace record and identifies relevant Central Act & TN Rules. It does not register a project with TNRERA.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Project Name</label>
              <input
                required
                placeholder="e.g. Cauvery Elite Enclave"
                value={newForm.projectName}
                onChange={(e) => setNewForm({ ...newForm, projectName: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Property Category</label>
              <select
                value={newForm.category}
                onChange={(e) => setNewForm({ ...newForm, category: e.target.value as PropertyCategory })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              >
                <option value="Apartment">Apartment</option>
                <option value="Independent House">Independent House</option>
                <option value="Villa">Villa</option>
                <option value="Residential Plot">Residential Plot</option>
                <option value="Commercial Property">Commercial Property</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Initial Lifecycle Stage</label>
              <select
                value={newForm.stage}
                onChange={(e) => setNewForm({ ...newForm, stage: e.target.value as ProjectStage })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Promoter / Builder Name</label>
              <input
                required
                value={newForm.promoterName}
                onChange={(e) => setNewForm({ ...newForm, promoterName: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Survey Number</label>
              <input
                required
                value={newForm.surveyNumber}
                onChange={(e) => setNewForm({ ...newForm, surveyNumber: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Land Extent (sq. metres)</label>
              <input
                type="number"
                required
                min={20}
                value={newForm.landExtentSqm}
                onChange={(e) => setNewForm({ ...newForm, landExtentSqm: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Built-up Area (sq. ft.)</label>
              <input
                type="number"
                required
                min={150}
                value={newForm.areaSqFt}
                onChange={(e) => setNewForm({ ...newForm, areaSqFt: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Total Units / Plots</label>
              <input
                type="number"
                required
                min={1}
                value={newForm.totalUnits}
                onChange={(e) => setNewForm({ ...newForm, totalUnits: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">District (Tamil Nadu)</label>
              <input
                required
                value={newForm.district}
                onChange={(e) => setNewForm({ ...newForm, district: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] focus:border-[#1C2024] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-[#646A72]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={newForm.isJdaProject}
                onChange={(e) => setNewForm({ ...newForm, isJdaProject: e.target.checked })}
                className="accent-[#8E2800]"
              />
              Joint Development Agreement (Triggers TN Rule 3(1)(e))
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={newForm.isPhasedDevelopment}
                onChange={(e) => setNewForm({ ...newForm, isPhasedDevelopment: e.target.checked })}
                className="accent-[#8E2800]"
              />
              Part of Phased Development (Aggregated under Sec 3(2)(a))
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#8E2800] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
          >
            <Plus className="h-4 w-4" /> {saving ? 'Creating…' : 'Create Project & Evaluate Rules'}
          </button>
        </form>
      )}

      {(subTab === 'basic' ||
        subTab === 'promoter' ||
        subTab === 'land' ||
        subTab === 'config' ||
        subTab === 'approvals' ||
        subTab === 'registration' ||
        subTab === 'lifecycle') && (
        <form onSubmit={handleSaveUpdates} className="border-2 border-[#1C2024] bg-[#FFFFFF] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#DCD8D0] pb-3">
            <h2 className="font-display text-xl font-bold text-[#1C2024]">
              Project Record Details — {subTabs.find((t) => t.id === subTab)?.label}
            </h2>
            {canEdit && (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#6E1F00]"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save Progress'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Project Name</label>
              <input
                disabled={!canEdit}
                value={editDraft.projectName}
                onChange={(e) => setEditDraft({ ...editDraft, projectName: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Survey Number</label>
              <input
                disabled={!canEdit}
                value={editDraft.surveyNumber}
                onChange={(e) => setEditDraft({ ...editDraft, surveyNumber: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Land Extent (sq. m.)</label>
              <input
                type="number"
                disabled={!canEdit}
                value={editDraft.landExtentSqm}
                onChange={(e) => setEditDraft({ ...editDraft, landExtentSqm: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Project Address</label>
              <input
                disabled={!canEdit}
                value={editDraft.address}
                onChange={(e) => setEditDraft({ ...editDraft, address: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">District & PIN</label>
              <input
                disabled={!canEdit}
                value={editDraft.district}
                onChange={(e) => setEditDraft({ ...editDraft, district: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Total Units / Apartments</label>
              <input
                type="number"
                disabled={!canEdit}
                value={editDraft.totalUnits}
                onChange={(e) => setEditDraft({ ...editDraft, totalUnits: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Planning Approval Ref</label>
              <input
                disabled={!canEdit}
                value={editDraft.planningApproval}
                onChange={(e) => setEditDraft({ ...editDraft, planningApproval: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Building Approval Ref</label>
              <input
                disabled={!canEdit}
                value={editDraft.buildingApproval}
                onChange={(e) => setEditDraft({ ...editDraft, buildingApproval: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Lifecycle Stage</label>
              <select
                disabled={!canEdit}
                value={editDraft.stage}
                onChange={(e) => setEditDraft({ ...editDraft, stage: e.target.value as ProjectStage })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] disabled:opacity-60"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Actual Physical Progress (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                disabled={!canEdit}
                value={editDraft.actualProgressPercent}
                onChange={(e) => setEditDraft({ ...editDraft, actualProgressPercent: Number(e.target.value) })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-[#1C2024] disabled:opacity-60"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#646A72] mb-1">Approved Parking & Applicable NOCs</label>
              <input
                disabled={!canEdit}
                value={`${editDraft.approvedParking} · ${editDraft.nocDetails}`}
                onChange={(e) => setEditDraft({ ...editDraft, nocDetails: e.target.value })}
                className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024] disabled:opacity-60"
              />
            </div>
          </div>

          <div className="border-t border-[#DCD8D0] pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#646A72]">
            <div>Promoter Company: <span className="font-semibold text-[#1C2024]">{project.companyName}</span></div>
            <div>Masked Demo PAN: <span className="font-mono font-semibold text-[#1C2024]">{project.maskedPan}</span></div>
            <div>Demo Reg. Ref: <span className="font-mono font-semibold text-[#1C2024]">{project.registrationNumber}</span></div>
          </div>
        </form>
      )}

      {subTab === 'milestones' && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#1C2024]">Project Milestones</h2>
          <div className="space-y-2.5">
            {project.milestones.map((ms) => (
              <div key={ms.id} className="flex flex-wrap items-center justify-between gap-3 border border-[#DCD8D0] bg-[#FAF8F5] px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold text-[#1C2024]">{ms.title}</div>
                  <div className="text-[#646A72]">Stage: {ms.stage} · Target: {ms.targetDate}</div>
                </div>
                <span className={`font-mono font-semibold ${ms.status === 'Completed' ? 'text-[#1B663E]' : 'text-[#9A6300]'}`}>
                  {ms.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="border-2 border-[#1C2024] bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2024]">
            <History className="h-4 w-4 text-[#8E2800]" /> Project Edit History
          </div>
          <div className="space-y-2 text-xs">
            {project.editHistory.map((h) => (
              <div key={h.id} className="border border-[#DCD8D0] bg-[#FAF8F5] px-4 py-2.5 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#1C2024]">{h.fieldChanged}</span>:{' '}
                  <span className="text-[#646A72]">{h.previousValue}</span> →{' '}
                  <span className="font-semibold text-[#1B663E]">{h.newValue}</span>
                </div>
                <div className="font-mono text-[11px] text-[#646A72]">
                  {h.actorName} ({h.actorRole}) · {h.timestamp.slice(0, 16)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
