import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Filter,
  MapPin,
  Scale,
  Search,
  Send,
  X,
} from 'lucide-react';
import { DocumentRecord, ProjectRecord, PropertyCategory } from '../../shared/types';
import { api } from '../utils/api';
import { PropertyVisualGallery } from './Visuals';

const CATEGORIES: ('All' | PropertyCategory)[] = [
  'All',
  'Independent House',
  'Apartment',
  'Villa',
  'Residential Plot',
  'Commercial Property',
];

export const ProjectSearchModule: React.FC<{
  allProjects: ProjectRecord[];
  selectedProjectId: string;
  onSelectProject: (project: ProjectRecord, jumpToWorkspace?: boolean) => void;
  onInspectDocument: (doc: DocumentRecord, project: ProjectRecord) => void;
  isPublicMode?: boolean;
  onBackPublic?: () => void;
}> = ({
  allProjects,
  selectedProjectId,
  onSelectProject,
  onInspectDocument,
  isPublicMode = false,
  onBackPublic,
}) => {
  const [sectionTab, setSectionTab] = useState<'directory' | 'exemption'>('directory');
  const [query, setQuery] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [category, setCategory] = useState<'All' | PropertyCategory>('All');
  const [stage, setStage] = useState('All');
  const [district, setDistrict] = useState('All');
  const [exemptionStatus, setExemptionStatus] = useState('All');
  const [smallHouseOnly, setSmallHouseOnly] = useState(false);
  const [maxPriceLakhs, setMaxPriceLakhs] = useState('');
  const [page, setPage] = useState(1);

  const [profileProject, setProfileProject] = useState<ProjectRecord | null>(null);
  const [profileDocs, setProfileDocs] = useState<DocumentRecord[]>([]);
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '' });
  const [enquirySent, setEnquirySent] = useState(false);

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(allProjects.map((p) => p.district))).sort()],
    [allProjects]
  );

  const autocompleteMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { matchingBuilders: [] as string[], matchingProjects: [] as ProjectRecord[] };
    const matchingBuilders = Array.from(
      new Set(
        allProjects
          .map((p) => p.promoterName)
          .filter((b) => b.toLowerCase().includes(q))
      )
    ).slice(0, 4);

    const matchingProjects = allProjects
      .filter(
        (p) =>
          p.projectName.toLowerCase().includes(q) ||
          p.promoterName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.registrationNumber.toLowerCase().includes(q)
      )
      .slice(0, 8);

    return { matchingBuilders, matchingProjects };
  }, [allProjects, query]);

  const filteredProjects = useMemo(() => {
    return allProjects.filter((p) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hit =
          p.projectName.toLowerCase().includes(q) ||
          p.promoterName.toLowerCase().includes(q) ||
          p.companyName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subType.toLowerCase().includes(q) ||
          p.bhkOrUnitType.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.registrationNumber.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (category !== 'All' && p.category !== category) return false;
      if (stage !== 'All' && p.stage !== stage) return false;
      if (district !== 'All' && p.district !== district) return false;
      if (exemptionStatus !== 'All' && p.exemption.status !== exemptionStatus) return false;
      if (smallHouseOnly && !(p.category === 'Independent House' && p.areaSqFt < 500)) return false;
      if (maxPriceLakhs && p.priceLakhs > Number(maxPriceLakhs)) return false;
      return true;
    });
  }, [allProjects, query, category, stage, district, exemptionStatus, smallHouseOnly, maxPriceLakhs]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const pagedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [query, category, stage, district, exemptionStatus, smallHouseOnly, maxPriceLakhs]);

  const openProfile = async (project: ProjectRecord) => {
    setProfileProject(project);
    setEnquirySent(false);
    onSelectProject(project, false);
    try {
      const ws = await api.getProjectWorkspace(project.id);
      setProfileDocs(ws.documents);
    } catch {
      setProfileDocs([]);
    }
  };

  const exemptionShowcase = useMemo(() => {
    const smallHouses = allProjects.filter((p) => p.category === 'Independent House' && p.areaSqFt < 500);
    const smallApts = allProjects.filter((p) => p.category === 'Apartment' && p.totalUnits <= 8);
    const borderlineOrReview = allProjects.filter((p) => p.exemption.status === 'Requires Legal Review');
    const exempt = allProjects.filter((p) => p.exemption.status === 'Potentially Exempt');
    const req = allProjects.filter((p) => p.exemption.status === 'Registration Required');
    return { smallHouses, smallApts, borderlineOrReview, exempt, req };
  }, [allProjects]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileProject) return;
    await api.submitEnquiry({ projectId: profileProject.id, ...enquiry });
    setEnquirySent(true);
    setEnquiry({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="space-y-6">
      {isPublicMode && onBackPublic && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1C2024] pb-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E2800]">
              PUBLIC REGISTRY SEARCH · DEMO DATASET
            </div>
            <h1 className="font-display text-3xl font-bold text-[#1C2024]">
              RERA TRACK — Property &amp; Exemption Search ({allProjects.length} Demo Records)
            </h1>
            <p className="text-xs text-[#646A72]">
              Search fictional Tamil Nadu demo builders, inspect property profiles, or evaluate Section 3(2)(a) thresholds.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackPublic}
            className="border border-[#1C2024] bg-white px-4 py-2 font-mono text-xs font-medium text-[#1C2024] hover:bg-[#1C2024] hover:text-white cursor-pointer"
          >
            Back to Overview
          </button>
        </div>
      )}

      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex border border-[#1C2024] bg-white p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setSectionTab('directory')}
            className={`px-4 py-2 transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'directory'
                ? 'bg-[#8E2800] text-white font-semibold'
                : 'text-[#646A72] hover:text-[#1C2024]'
            }`}
          >
            Property Directory & Builder Search ({allProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('exemption')}
            className={`px-4 py-2 transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'exemption'
                ? 'bg-[#8E2800] text-white font-semibold'
                : 'text-[#646A72] hover:text-[#1C2024]'
            }`}
          >
            RERA Applicability & Exemption Check (Sec 3(2)(a))
          </button>
        </div>

        <div className="text-xs font-mono text-[#646A72]">
          All records labelled <span className="text-[#8E2800] font-semibold">DEMO DATA</span> · 15 Fictional Builders
        </div>
      </div>

      {sectionTab === 'directory' && (
        <>
          {/* Autocomplete Search Bar + Multi-Filter Controls */}
          <div className="border border-[#DCD8D0] bg-white p-4 space-y-4">
            <div className="relative">
              <div className="flex items-center gap-2 border border-[#1C2024] bg-[#FAF8F5] px-3 py-2.5 focus-within:border-[#8E2800]">
                <Search className="h-4 w-4 text-[#646A72] shrink-0" />
                <input
                  value={query}
                  onFocus={() => setShowAutocomplete(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowAutocomplete(true);
                  }}
                  placeholder="Search by builder (e.g., Rathika Developers, NANS Developers), project name, Independent House, Villa, Plot, or district…"
                  className="w-full bg-transparent text-sm text-[#1C2024] placeholder:text-[#646A72]/70 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setShowAutocomplete(false);
                    }}
                    aria-label="Clear search"
                    className="text-[#646A72] hover:text-[#1C2024]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {showAutocomplete && query.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-80 overflow-y-auto border border-[#1C2024] bg-white shadow-xl">
                  {autocompleteMatches.matchingBuilders.length > 0 && (
                    <div className="border-b border-[#DCD8D0] p-2">
                      <div className="px-2 py-1 text-[10px] font-mono text-[#646A72]">MATCHING BUILDERS / PROMOTERS</div>
                      {autocompleteMatches.matchingBuilders.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => {
                            setQuery(b);
                            setShowAutocomplete(false);
                          }}
                          className="flex w-full items-center justify-between px-2.5 py-1.5 text-left text-xs text-[#1C2024] hover:bg-[#FAF8F5]"
                        >
                          <span className="font-semibold">{b}</span>
                          <span className="font-mono text-[11px] text-[#646A72]">
                            {allProjects.filter((p) => p.promoterName === b).length} demo properties
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="p-2">
                    <div className="px-2 py-1 text-[10px] font-mono text-[#646A72]">
                      MATCHING PROPERTIES ({autocompleteMatches.matchingProjects.length})
                    </div>
                    {autocompleteMatches.matchingProjects.length === 0 ? (
                      <div className="px-2.5 py-2 text-xs text-[#646A72]">No matching properties found.</div>
                    ) : (
                      autocompleteMatches.matchingProjects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setShowAutocomplete(false);
                            openProfile(p);
                          }}
                          className="flex w-full items-center justify-between gap-3 px-2.5 py-2 text-left text-xs hover:bg-[#FAF8F5]"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#1C2024] truncate">{p.projectName}</div>
                            <div className="text-[11px] text-[#646A72] truncate">
                              {p.promoterName} · {p.category} · {p.areaSqFt} sq.ft · {p.locality}, {p.district}
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-[#8E2800] font-semibold shrink-0">
                            {p.priceDisplay}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (cat !== 'Independent House') setSmallHouseOnly(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat
                      ? 'bg-[#8E2800] text-white'
                      : 'border border-[#DCD8D0] bg-[#FAF8F5] text-[#646A72] hover:text-[#1C2024]'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCategory('Independent House');
                  setSmallHouseOnly(!smallHouseOnly);
                }}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  smallHouseOnly
                    ? 'bg-[#1C2024] text-white font-semibold'
                    : 'border border-[#9A6300] bg-[#FAF8F5] text-[#9A6300] hover:bg-[#EFECE6]'
                }`}
              >
                Houses &lt; 500 sq. ft. ({exemptionShowcase.smallHouses.length})
              </button>
            </div>

            {/* Secondary Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-[#646A72] mb-1">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-2.5 py-1.5 text-[#1C2024]"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#646A72] mb-1">Project Stage</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-2.5 py-1.5 text-[#1C2024]"
                >
                  <option value="All">All Stages</option>
                  <option value="Pre-registration">Pre-registration</option>
                  <option value="Registration submitted">Registration submitted</option>
                  <option value="Registered">Registered</option>
                  <option value="Construction">Construction</option>
                  <option value="Completion">Completion</option>
                  <option value="Handover">Handover</option>
                </select>
              </div>
              <div>
                <label className="block text-[#646A72] mb-1">RERA Applicability (DEMO)</label>
                <select
                  value={exemptionStatus}
                  onChange={(e) => setExemptionStatus(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-2.5 py-1.5 text-[#1C2024]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Registration Required">Registration Required</option>
                  <option value="Potentially Exempt">Potentially Exempt</option>
                  <option value="Requires Legal Review">Requires Legal Review</option>
                </select>
              </div>
              <div>
                <label className="block text-[#646A72] mb-1">Max Budget (Lakhs ₹)</label>
                <select
                  value={maxPriceLakhs}
                  onChange={(e) => setMaxPriceLakhs(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-2.5 py-1.5 text-[#1C2024]"
                >
                  <option value="">Any Price</option>
                  <option value="35">Up to ₹35 Lakhs</option>
                  <option value="60">Up to ₹60 Lakhs</option>
                  <option value="100">Up to ₹1 Cr</option>
                  <option value="200">Up to ₹2 Cr</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#646A72] pt-2 border-t border-[#DCD8D0]">
              <span>
                Showing <strong className="font-mono tabular-nums text-[#1C2024]">{filteredProjects.length}</strong> of{' '}
                <strong className="font-mono tabular-nums text-[#1C2024]">{allProjects.length}</strong> demo records
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuery('Rathika Developers')}
                  className="text-[#1C2024] underline hover:text-[#8E2800] cursor-pointer"
                >
                  Try: Rathika Developers
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('NANS Developers')}
                  className="text-[#1C2024] underline hover:text-[#8E2800] cursor-pointer"
                >
                  Try: NANS Developers
                </button>
                {(query || category !== 'All' || stage !== 'All' || district !== 'All' || exemptionStatus !== 'All' || smallHouseOnly || maxPriceLakhs) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCategory('All');
                      setStage('All');
                      setDistrict('All');
                      setExemptionStatus('All');
                      setSmallHouseOnly(false);
                      setMaxPriceLakhs('');
                    }}
                    className="inline-flex items-center gap-1 text-[#8E2800] font-medium cursor-pointer"
                  >
                    <Filter className="h-3 w-3" /> Reset Filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Property Grid */}
          {pagedProjects.length === 0 ? (
            <div className="border border-[#DCD8D0] bg-white p-10 text-center space-y-2">
              <Building2 className="mx-auto h-8 w-8 text-[#646A72]" />
              <div className="text-sm font-semibold text-[#1C2024]">No matching properties</div>
              <p className="text-xs text-[#646A72]">Try clearing your search query or adjusting category/budget filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {pagedProjects.map((project) => {
                const isSelected = project.id === selectedProjectId;
                return (
                  <div
                    key={project.id}
                    className={`group flex flex-col overflow-hidden border bg-white transition-colors ${
                      isSelected ? 'border-2 border-[#8E2800]' : 'border-[#DCD8D0] hover:border-[#1C2024]'
                    }`}
                  >
                    <PropertyVisualGallery project={project} compact />

                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[#646A72] truncate">
                          {project.promoterName} · {project.bhkOrUnitType}
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#1C2024] line-clamp-1">
                          {project.projectName}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#646A72]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8E2800]" />
                          <span className="truncate">
                            {project.locality}, {project.district}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-y border-[#DCD8D0] py-2.5 text-[11px]">
                        <div>
                          <div className="text-[#646A72]">Built-up</div>
                          <div className="font-mono tabular-nums text-[#1C2024] font-medium">{project.areaSqFt} sf</div>
                        </div>
                        <div>
                          <div className="text-[#646A72]">Land</div>
                          <div className="font-mono tabular-nums text-[#1C2024] font-medium">{project.landExtentSqm} sm</div>
                        </div>
                        <div>
                          <div className="text-[#646A72]">Price</div>
                          <div className="font-mono tabular-nums text-[#1C2024] font-medium">{project.priceDisplay}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className={`font-semibold ${
                            project.exemption.status === 'Potentially Exempt'
                              ? 'text-[#1B663E]'
                              : project.exemption.status === 'Requires Legal Review'
                              ? 'text-[#9A6300]'
                              : 'text-[#1C2024]'
                          }`}
                        >
                          {project.exemption.status}
                        </span>
                        <span className="font-mono text-[#646A72]">{project.stage}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openProfile(project)}
                          className="flex-1 border border-[#1C2024] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1C2024] hover:bg-[#1C2024] hover:text-white cursor-pointer"
                        >
                          View Full Profile
                        </button>
                        {!isPublicMode && (
                          <button
                            type="button"
                            onClick={() => onSelectProject(project, true)}
                            className="bg-[#8E2800] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E1F00] whitespace-nowrap cursor-pointer"
                          >
                            Load Workspace
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#DCD8D0] pt-4 text-xs text-[#646A72]">
              <span>
                Page <strong className="font-mono text-[#1C2024]">{page}</strong> of{' '}
                <strong className="font-mono text-[#1C2024]">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="border border-[#1C2024] bg-white px-3 py-1.5 text-[#1C2024] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="border border-[#1C2024] bg-white px-3 py-1.5 text-[#1C2024] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* SECTION 4: DEDICATED RERA APPLICABILITY & EXEMPTION CHECK (Section 3(2)(a)) */}
      {sectionTab === 'exemption' && (
        <div className="space-y-6">
          <div className="border border-[#9A6300] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C2024]">
              <Scale className="h-4 w-4 text-[#8E2800]" />
              Statutory Threshold under Section 3(2)(a), RERA Act 2016 (DEMO Evaluation)
            </div>
            <p className="text-xs leading-relaxed text-[#646A72]">
              Under Section 3(2)(a), prior RERA registration is not required where the{' '}
              <strong className="text-[#1C2024]">area of land proposed to be developed does not exceed 500 square metres</strong>{' '}
              OR the <strong className="text-[#1C2024]">number of apartments proposed to be developed does not exceed 8 inclusive of all phases</strong>. Do not confuse{' '}
              <strong className="text-[#8E2800]">500 sq. metres (~5,381.96 sq. ft.)</strong> of land area with{' '}
              <strong className="text-[#8E2800]">500 sq. feet (~46.45 sq. m.)</strong> of built-up house area. Even small houses below 500 sq. ft. are evaluated against phased layout aggregation and parent land extent before classifying them as Potentially Exempt or Requires Legal Review.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="text-[#646A72]">Houses &lt; 500 sq. ft.</div>
                <div className="font-mono text-xl font-bold text-[#1C2024]">{exemptionShowcase.smallHouses.length}</div>
              </div>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="text-[#646A72]">Potentially Exempt (DEMO)</div>
                <div className="font-mono text-xl font-bold text-[#1B663E]">{exemptionShowcase.exempt.length}</div>
              </div>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="text-[#646A72]">Requires Legal Review</div>
                <div className="font-mono text-xl font-bold text-[#9A6300]">{exemptionShowcase.borderlineOrReview.length}</div>
              </div>
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-3">
                <div className="text-[#646A72]">Registration Required</div>
                <div className="font-mono text-xl font-bold text-[#8E2800]">{exemptionShowcase.req.length}</div>
              </div>
            </div>
          </div>

          <div className="border border-[#DCD8D0] bg-white overflow-hidden">
            <div className="border-b border-[#DCD8D0] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-[#1C2024]">
                Small-Project, Below-500 sq. ft. Houses &amp; ≤8-Unit Threshold Evaluation Cases (DEMO)
              </div>
              <span className="font-mono text-[11px] text-[#646A72]">Click any row to open full property profile</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#646A72]">
                  <tr>
                    <th className="px-4 py-2.5">Project / Builder</th>
                    <th className="px-4 py-2.5">Category & Built-Up</th>
                    <th className="px-4 py-2.5">Land Area / Units</th>
                    <th className="px-4 py-2.5">DEMO Result</th>
                    <th className="px-4 py-2.5">Statutory Reason & Evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8D0]">
                  {[...exemptionShowcase.smallHouses, ...exemptionShowcase.smallApts, ...exemptionShowcase.borderlineOrReview.slice(0, 8)]
                    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)
                    .map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => openProfile(p)}
                        className="cursor-pointer hover:bg-[#FAF8F5]"
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#1C2024]">{p.projectName}</div>
                          <div className="text-[11px] text-[#646A72]">{p.promoterName} · {p.locality}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-[#1C2024]">{p.category}</div>
                          <div className="font-mono tabular-nums text-[11px] text-[#646A72]">{p.areaSqFt} sq. ft.</div>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums">
                          <div>{p.landExtentSqm} sq. m.</div>
                          <div className="text-[11px] text-[#646A72]">
                            {p.totalUnits} unit(s) {p.isPhasedDevelopment ? '· Phased' : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div
                            className={`font-semibold ${
                              p.exemption.status === 'Potentially Exempt'
                                ? 'text-[#1B663E]'
                                : p.exemption.status === 'Requires Legal Review'
                                ? 'text-[#9A6300]'
                                : 'text-[#8E2800]'
                            }`}
                          >
                            {p.exemption.status}
                          </div>
                          <div className="text-[10px] font-mono text-[#646A72]">{p.exemption.provision}</div>
                        </td>
                        <td className="px-4 py-3 max-w-md text-[#646A72]">
                          <div>{p.exemption.reason}</div>
                          <div className="mt-1 text-[11px] text-[#1C2024]">
                            Evidence: {p.exemption.evidenceRequired.join(' · ')}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FULL PROPERTY PROFILE DRAWER / MODAL */}
      {profileProject && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1C2024]/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border-2 border-[#1C2024] bg-[#F7F5F0] text-[#1C2024] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#1C2024] bg-white px-6 py-4">
              <div>
                <div className="text-xs font-mono text-[#8E2800] font-semibold">
                  DEMO DATA · {profileProject.id} · {profileProject.category} ({profileProject.subType})
                </div>
                <h2 className="mt-0.5 font-display text-2xl font-bold text-[#1C2024]">
                  {profileProject.projectName}
                </h2>
                <div className="text-xs text-[#646A72]">
                  Promoter: {profileProject.companyName} · {profileProject.address}, {profileProject.district} - {profileProject.pinCode}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!isPublicMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = profileProject;
                      setProfileProject(null);
                      onSelectProject(target, true);
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#8E2800] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6E1F00] cursor-pointer"
                  >
                    Open Connected Modules <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setProfileProject(null)}
                  className="border border-[#DCD8D0] p-1.5 text-[#646A72] hover:text-[#1C2024] hover:border-[#1C2024] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <PropertyVisualGallery project={profileProject} />
                </div>
                <div className="lg:col-span-5 space-y-4">
                  <div className="border border-[#DCD8D0] bg-white p-4 space-y-2.5 text-xs">
                    <div className="font-semibold text-[#1C2024]">Property &amp; Statutory Specifications (DEMO)</div>
                    <dl className="space-y-1.5">
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Configuration</dt>
                        <dd className="font-medium">{profileProject.bhkOrUnitType}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Built-up / Carpet Area</dt>
                        <dd className="font-mono tabular-nums">
                          {profileProject.areaSqFt} / {profileProject.carpetAreaSqFt} sq.ft
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Land Extent</dt>
                        <dd className="font-mono tabular-nums">{profileProject.landExtentSqm} sq. metres</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Blocks / Floors / Units</dt>
                        <dd className="font-mono tabular-nums">
                          {profileProject.blocks} / {profileProject.floors} / {profileProject.totalUnits} ({profileProject.availableUnits} avail)
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Indicative Demo Price</dt>
                        <dd className="font-mono tabular-nums text-[#1B663E] font-semibold">{profileProject.priceDisplay}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Survey Number</dt>
                        <dd className="font-mono">{profileProject.surveyNumber}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Registration Ref (DEMO)</dt>
                        <dd className="font-mono text-right">{profileProject.registrationNumber}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Planning / Building Permit</dt>
                        <dd className="font-mono text-right">{profileProject.planningApproval}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#646A72]">Stage &amp; Progress</dt>
                        <dd className="font-mono">
                          {profileProject.stage} ({profileProject.actualProgressPercent}%)
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Section 3(2)(a) Exemption Verdict */}
                  <div className="border border-[#DCD8D0] bg-white p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1C2024]">Exemption Evaluation (DEMO)</span>
                      <span
                        className={`font-semibold ${
                          profileProject.exemption.status === 'Potentially Exempt'
                            ? 'text-[#1B663E]'
                            : profileProject.exemption.status === 'Requires Legal Review'
                            ? 'text-[#9A6300]'
                            : 'text-[#8E2800]'
                        }`}
                      >
                        {profileProject.exemption.status}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[#646A72]">{profileProject.exemption.provision}</div>
                    <p className="text-[#646A72] leading-relaxed">{profileProject.exemption.reason}</p>
                  </div>
                </div>
              </div>

              {/* Connected Documents Clickable Preview */}
              <div className="border border-[#DCD8D0] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[#1C2024]">
                    Connected Project &amp; Buyer Documents (Click any record to inspect)
                  </h3>
                  <span className="font-mono text-xs text-[#646A72]">{profileDocs.length} records</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {profileDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => onInspectDocument(doc, profileProject)}
                      className="flex items-start gap-2.5 border border-[#DCD8D0] bg-[#FAF8F5] p-3 text-left hover:border-[#8E2800] cursor-pointer"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-[#8E2800] mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#1C2024] truncate">{doc.title}</div>
                        <div className="text-[11px] text-[#646A72] truncate">
                          {doc.domainCategory} · {doc.legalReference}
                        </div>
                        <div
                          className={`mt-1 text-[10px] font-mono ${
                            doc.verificationOutcome === 'Passed configured checks'
                              ? 'text-[#1B663E]'
                              : 'text-[#8E2800]'
                          }`}
                        >
                          {doc.verificationOutcome}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Buyer Enquiry */}
              <form onSubmit={handleEnquirySubmit} className="border border-[#DCD8D0] bg-white p-4 space-y-3">
                <div className="font-display text-lg font-bold text-[#1C2024]">
                  Submit Buyer Disclosure Enquiry
                </div>
                {enquirySent && (
                  <div className="flex items-center gap-2 border border-[#1B663E] bg-[#1B663E]/10 p-2.5 text-xs text-[#1B663E]">
                    <CheckCircle2 className="h-4 w-4" /> Enquiry logged for {profileProject.projectName}.
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <input
                    required
                    placeholder="Your Name"
                    value={enquiry.name}
                    onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                    className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={enquiry.email}
                    onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                    className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={enquiry.phone}
                    onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
                    className="border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-[#1C2024]"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    required
                    placeholder="Ask about sanctioned plans, carpet area, or compliance disclosures..."
                    value={enquiry.message}
                    onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                    className="flex-1 border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C2024]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 bg-[#8E2800] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-[#6E1F00] whitespace-nowrap cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Send Enquiry
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
