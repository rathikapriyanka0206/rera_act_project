import {
  ExemptionEvaluation,
  ProjectRecord,
  PropertyCategory,
  RegulatoryProvision,
} from './types';

export const REGULATORY_PROVISIONS: RegulatoryProvision[] = [
  // Central Act — Real Estate (Regulation and Development) Act, 2016
  {
    id: 'act-sec-3',
    source: 'Central Act',
    provisionNumber: 'Section 3',
    legalTitle: 'Prior registration of real estate project with Real Estate Regulatory Authority',
    plainExplanation:
      'Promoters cannot advertise, market, book, sell, or invite persons to purchase any plot, apartment, or building in a real estate project without prior registration, unless exempt under Section 3(2). Section 3(2)(a) sets the threshold at 500 square metres of land area or 8 apartments inclusive of all phases.',
    responsibleRole: 'Promoter',
    applicableStages: ['Pre-registration', 'Registration submitted'],
    requiredEvidence: ['Land Extent Proof', 'Phase-wise Unit Count', 'Registration Application'],
    applicabilityCondition:
      'Applies where land area exceeds 500 sq. metres OR proposed apartments exceed 8 (inclusive of all phases), unless renovation/repair without marketing or sale.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Registration Threshold & Applicability',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-4',
    source: 'Central Act',
    provisionNumber: 'Section 4',
    legalTitle: 'Application for registration of real estate projects & 70% Separate Account',
    plainExplanation:
      'Requires promoters to submit authenticated project details, sanctioned plans, land title, encumbrance records, and a declaration supported by an affidavit. Section 4(2)(l)(D) mandates depositing 70% of amounts realised from allottees into a separate scheduled bank account to cover construction and land cost.',
    responsibleRole: 'Promoter',
    applicableStages: ['Pre-registration', 'Registration submitted', 'Registered', 'Construction'],
    requiredEvidence: [
      'Promoter PAN & Audited Balance Sheet',
      'Land Title & Encumbrance Certificate',
      'Sanctioned Layout / Building Plan',
      'Separate Bank Account Declaration — Sec 4(2)(l)(D)',
    ],
    applicabilityCondition: 'Mandatory for all registrable real estate projects.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Registration Dossier & Financial Pool',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-5',
    source: 'Central Act',
    provisionNumber: 'Section 5',
    legalTitle: 'Grant of registration',
    plainExplanation:
      'Governs the Authority’s review and grant or rejection of project registration within 30 days, issuing a registration number, login ID, and password for website disclosures.',
    responsibleRole: 'Authority',
    applicableStages: ['Registration submitted', 'Registered'],
    requiredEvidence: ['Registration Certificate Reference', 'Registration Validity Dates'],
    applicabilityCondition: 'Applies after filing a complete Section 4 registration application.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Registration Lifecycle',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-6',
    source: 'Central Act',
    provisionNumber: 'Section 6',
    legalTitle: 'Extension of registration',
    plainExplanation:
      'Allows registration validity extension in cases of force majeure or reasonable circumstances without default of the promoter, up to an aggregate period not exceeding one year.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction'],
    requiredEvidence: ['Extension Application', 'Updated Construction Schedule'],
    applicabilityCondition: 'Triggered when project completion approaches or passes registration validity.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Deadline & Extension Controls',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-7',
    source: 'Central Act',
    provisionNumber: 'Section 7',
    legalTitle: 'Revocation of registration',
    plainExplanation:
      'Empowers the Authority to revoke project registration upon default, violation of sanctioned terms, or unfair practices after giving 30 days written notice.',
    responsibleRole: 'Authority',
    applicableStages: ['Registered', 'Construction', 'Completion'],
    requiredEvidence: ['Compliance Audit Trail', 'Notice & Show-Cause Records'],
    applicabilityCondition: 'Applies when serious regulatory non-compliance or abandonment is flagged.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Enforcement & Risk Controls',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-11',
    source: 'Central Act',
    provisionNumber: 'Section 11',
    legalTitle: 'Functions and duties of promoter',
    plainExplanation:
      'Requires the promoter to create and maintain quarterly webpage updates (inventory booked, approvals obtained, construction stage), provide sanctioned plans at booking, execute registered conveyance deeds, and obtain completion/occupancy certificates.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Quarterly Disclosure Logs', 'Booking Register', 'Completion Certificate'],
    applicabilityCondition: 'Continuous promoter duty throughout registration until handover.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Promoter Disclosures',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-12',
    source: 'Central Act',
    provisionNumber: 'Section 12',
    legalTitle: 'Obligations of promoter regarding veracity of advertisement or prospectus',
    plainExplanation:
      'Protects buyers who suffer loss due to false or misleading statements in brochures, prospectuses, or advertisements, enabling withdrawal with full refund and interest.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction'],
    requiredEvidence: ['Promotional Brochure Archive', 'Sanctioned Plan Comparison'],
    applicabilityCondition: 'Applies whenever units or plots are advertised or marketed.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Transparency & Marketing Accuracy',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-13',
    source: 'Central Act',
    provisionNumber: 'Section 13',
    legalTitle: 'No deposit or advance to be taken by promoter without first entering into agreement for sale',
    plainExplanation:
      'Prohibits accepting more than 10% of the apartment/plot/building cost as advance or application fee without first executing and registering a written Agreement for Sale specifying construction milestones and payment schedules.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction', 'Completion'],
    requiredEvidence: ['Agreement for Sale', 'Allotment Letter', 'Payment Schedule & Receipts'],
    applicabilityCondition: 'Applies whenever allottee advance exceeds 10% of total consideration.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Agreement & Advance Cap',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-14',
    source: 'Central Act',
    provisionNumber: 'Section 14',
    legalTitle: 'Adherence to sanctioned plans and project specifications by the promoter',
    plainExplanation:
      'Requires adherence to sanctioned plans and specifications; alterations require written consent of two-thirds of allottees (except minor additions/alterations). Includes 5-year structural defect liability after possession.',
    responsibleRole: 'Promoter',
    applicableStages: ['Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Approved Building Plan', 'Structural Stability Certificate', '2/3 Allottee Consent (if altered)'],
    applicabilityCondition: 'Applies during construction and 5 years post-possession.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Plan Adherence & Structural Warranty',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-17',
    source: 'Central Act',
    provisionNumber: 'Section 17',
    legalTitle: 'Transfer of title and common areas',
    plainExplanation:
      'Mandates executing registered conveyance deeds in favour of the allottee and handing over common areas and original title/plan documents to the association of allottees within the prescribed period.',
    responsibleRole: 'Promoter',
    applicableStages: ['Completion', 'Handover'],
    requiredEvidence: ['Registered Conveyance Deed', 'Association Handover Minutes', 'Occupancy Certificate'],
    applicabilityCondition: 'Applies at Completion and Handover stages.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Title Transfer & Handover',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-18',
    source: 'Central Act',
    provisionNumber: 'Section 18',
    legalTitle: 'Return of amount and compensation',
    plainExplanation:
      'Provides allottees the right to seek refund with prescribed interest if the promoter fails to complete or hand over possession as per the Agreement for Sale, or interest for every month of delay if the allottee continues.',
    responsibleRole: 'Allottee',
    applicableStages: ['Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Agreement for Sale', 'Payment Receipts', 'Due Date vs Actual Possession Record'],
    applicabilityCondition: 'Applicable when promoter delays possession or defaults under Section 18.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Buyer Remedies & Indicative Claims',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-19',
    source: 'Central Act',
    provisionNumber: 'Section 19',
    legalTitle: 'Rights and duties of allottees',
    plainExplanation:
      'Grants allottees the right to obtain sanctioned plans, stage-wise construction schedules, and claim possession; simultaneously obliges allottees to make timely payments per the Agreement for Sale and join the association.',
    responsibleRole: 'Allottee',
    applicableStages: ['Registered', 'Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Payment Register', 'Demand Letters', 'Possession Intimation'],
    applicabilityCondition: 'Applies to all booked/allotted units.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Buyer Rights & Payment Discipline',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'act-sec-31',
    source: 'Central Act',
    provisionNumber: 'Section 31',
    legalTitle: 'Filing of complaints with the Authority or adjudicating officer',
    plainExplanation:
      'Allows aggrieved allottees, promoters, or associations to file formal complaints with TNRERA or the Adjudicating Officer regarding violations of the Act or Rules.',
    responsibleRole: 'Allottee',
    applicableStages: ['Registered', 'Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Correspondence Log', 'Payment Reconciliation', 'Defect Evidence'],
    applicabilityCondition: 'Available where a contravention or dispute under the Act arises.',
    effectiveVersion: 'Act 16 of 2016 · Effective 01 May 2017',
    checklistGroup: 'Dispute & Grievance Evidence',
    verifiedStatus: 'Verified Reference',
  },

  // Tamil Nadu Rules — Tamil Nadu Real Estate (Regulation and Development) Rules, 2017
  {
    id: 'tn-rule-1',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 1',
    legalTitle: 'Short title and commencement',
    plainExplanation:
      'Establishes the Tamil Nadu Real Estate (Regulation and Development) Rules, 2017 notified by the Government of Tamil Nadu for projects situated in Tamil Nadu.',
    responsibleRole: 'Authority',
    applicableStages: ['Pre-registration', 'Registration submitted', 'Registered'],
    requiredEvidence: ['Tamil Nadu Jurisdiction Address & District'],
    applicabilityCondition: 'Applies to all projects located within Tamil Nadu.',
    effectiveVersion: 'G.O. Ms. No. 112 (22 Jun 2017)',
    checklistGroup: 'Jurisdiction & Scope',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-2',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 2',
    legalTitle: 'Definitions',
    plainExplanation:
      'Defines key terms under the Tamil Nadu Rules including layout, authenticated copy, commencement certificate, and prescribed forms.',
    responsibleRole: 'Promoter',
    applicableStages: ['Pre-registration', 'Registration submitted'],
    requiredEvidence: ['Project Category & Approval Terminology Check'],
    applicabilityCondition: 'Interpretive baseline for all Tamil Nadu RERA filings.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Jurisdiction & Scope',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-3',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 3',
    legalTitle: 'Information and documents to be furnished by the promoter for registration',
    plainExplanation:
      'Lists mandatory registration dossier items in Tamil Nadu: Rule 3(1)(a) Promoter PAN; 3(1)(b) audited balance sheet; 3(1)(c) land title deed; 3(1)(d) encumbrance certificate; 3(1)(e) landowner consent & JDA if applicable; 3(1)(f) project coordinates; 3(1)(g) sanctioned plan & NOCs; 3(1)(h) approved parking; 3(1)(i) structural & MEP drawings.',
    responsibleRole: 'Promoter',
    applicableStages: ['Pre-registration', 'Registration submitted'],
    requiredEvidence: [
      'Promoter PAN — Rule 3(1)(a)',
      'Audited Balance Sheet — Rule 3(1)(b)',
      'Land Title Deed — Rule 3(1)(c)',
      'Encumbrance Certificate — Rule 3(1)(d)',
      'Landowner Consent / JDA — Rule 3(1)(e)',
      'Project Coordinates — Rule 3(1)(f)',
      'Approved Plan, Building Permit & NOCs — Rule 3(1)(g)',
      'Approved Parking Details — Rule 3(1)(h)',
      'Structural & Technical Drawings — Rule 3(1)(i)',
    ],
    applicabilityCondition: 'Mandatory for all registrable Tamil Nadu projects; Rule 3(1)(e) applies conditionally if land is not solely owned by promoter.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'TN Rule 3 Pre-Registration Dossier',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-4',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 4',
    legalTitle: 'Disclosure by promoters of existing / ongoing projects',
    plainExplanation:
      'Specifies additional disclosures for ongoing projects that commenced before the Act, including original sanction details, extent of construction completed, carpet area, and balance work.',
    responsibleRole: 'Promoter',
    applicableStages: ['Pre-registration', 'Registration submitted', 'Construction'],
    requiredEvidence: ['Completion Percentage Certificate', 'Carpet & Plot Area Statement'],
    applicabilityCondition: 'Applies to ongoing projects without completion certificate as on commencement.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Ongoing Project Disclosures',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-5',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 5',
    legalTitle: 'Withdrawal of sums deposited in separate account & professional certificates',
    plainExplanation:
      'Governs the withdrawal procedure from the separate project account (established under Section 4(2)(l)(D)) in proportion to percentage completion, requiring three professional certificates: Engineer Certificate, Architect Certificate, and Chartered Accountant Certificate.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction'],
    requiredEvidence: [
      'Engineer Certificate (Cost Incurred)',
      'Architect Certificate (% Completion)',
      'Chartered Accountant Certificate (Amounts Realised & Withdrawn)',
    ],
    applicabilityCondition: 'Mandatory whenever funds are withdrawn from the Section 4(2)(l)(D) separate project account.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Financial Withdrawal Governance',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-6',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 6',
    legalTitle: 'Grant or rejection of registration of the project',
    plainExplanation:
      'Details Form C (registration certificate) and Form D (intimation of rejection) procedures under Tamil Nadu Rules.',
    responsibleRole: 'Authority',
    applicableStages: ['Registration submitted', 'Registered'],
    requiredEvidence: ['Registration Certificate Reference (Demo Form C)'],
    applicabilityCondition: 'Applies to submitted registration dossiers.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Registration Lifecycle',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-7',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 7',
    legalTitle: 'Extension of registration of the project',
    plainExplanation:
      'Prescribes Form E application and supporting justification documents required to extend project registration in Tamil Nadu.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction'],
    requiredEvidence: ['Extension Rationale', 'Updated Milestone Timeline'],
    applicabilityCondition: 'Required before registration validity lapses if completion is delayed.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Deadline & Extension Controls',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-8',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 8',
    legalTitle: 'Revocation of registration of the project',
    plainExplanation:
      'Sets out Tamil Nadu procedural rules for notice, revocation order, and alternative completion safeguards.',
    responsibleRole: 'Authority',
    applicableStages: ['Registered', 'Construction', 'Completion'],
    requiredEvidence: ['Compliance Breach Log'],
    applicabilityCondition: 'Applies during revocation proceedings.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Enforcement & Risk Controls',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-9',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 9',
    legalTitle: 'Agreement for Sale and Construction Agreement',
    plainExplanation:
      'Specifies the model Agreement for Sale and Construction Agreement formats in Tamil Nadu detailing carpet area, undivided share (UDS), payment milestones, and handover timelines.',
    responsibleRole: 'Promoter',
    applicableStages: ['Registered', 'Construction', 'Completion'],
    requiredEvidence: ['Agreement for Sale (Model Format)', 'Construction Agreement (where applicable)'],
    applicabilityCondition: 'Mandatory before collecting more than 10% cost from allottees.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Agreement & Advance Cap',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-10',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 10',
    legalTitle: 'Formation of Association and handover of common areas',
    plainExplanation:
      'Covers formation of the association of allottees and timeline for handing over common areas, amenities, and original plans.',
    responsibleRole: 'Promoter',
    applicableStages: ['Completion', 'Handover'],
    requiredEvidence: ['Association Registration Record', 'Common Area Handover Checklist'],
    applicabilityCondition: 'Applies once majority of units are booked and completion is achieved.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Title Transfer & Handover',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rules-11-16',
    source: 'TN Rules',
    provisionNumber: 'TN Rules 11–16',
    legalTitle: 'Registration, renewal, and duties of Real Estate Agents',
    plainExplanation:
      'Governs agent registration (Form G/H), renewal, books of accounts, and fair-dealing obligations. Shown only when Agent-assisted marketing applies.',
    responsibleRole: 'Real Estate Agent',
    applicableStages: ['Registered', 'Construction'],
    requiredEvidence: ['Agent Registration Reference'],
    applicabilityCondition: 'Applies only to registered Real Estate Agents; excluded from direct Promoter/Buyer checks unless Agent role is enabled.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Agent Regulation (Conditional)',
    agentOnly: true,
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-17',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 17',
    legalTitle: 'Information to be published on the Authority’s website',
    plainExplanation:
      'Specifies the public portal records that TNRERA publishes on its official website (registered projects, promoter profiles, quarterly updates, and defaulters). Distinct from promoter obligations under Section 11.',
    responsibleRole: 'Authority',
    applicableStages: ['Registered', 'Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Public Disclosure Snapshot', 'Authority Portal Publication Fields'],
    applicabilityCondition: 'Governs Authority website disclosures for registered Tamil Nadu projects.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Authority Website Publication',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-18',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 18',
    legalTitle: 'Rate of interest payable by the promoter and the allottee',
    plainExplanation:
      'Prescribes the rate of interest (State Bank of India Highest Marginal Cost of Lending Rate + 2% per annum) applicable under the Rules where interest is payable for delay or default.',
    responsibleRole: 'Promoter',
    applicableStages: ['Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Payment Date Log', 'Delay Duration Basis', 'SBI MCLR Reference Input'],
    applicabilityCondition: 'Applies to indicative interest computations for delay/default; verify exact legal circumstances.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Interest & Refund Parameters',
    verifiedStatus: 'Verified Reference',
  },
  {
    id: 'tn-rule-19',
    source: 'TN Rules',
    provisionNumber: 'TN Rule 19',
    legalTitle: 'Timelines for refund',
    plainExplanation:
      'Sets out the procedural timeline framework for refunds ordered or payable under the Act and Rules, subject to the specific legal circumstances and Authority directions.',
    responsibleRole: 'Promoter',
    applicableStages: ['Construction', 'Completion', 'Handover'],
    requiredEvidence: ['Cancellation / Withdrawal Notice', 'Reconciled Payment Receipts'],
    applicabilityCondition: 'Applies where refund liability arises under Section 18 or Section 12, subject to legal circumstances.',
    effectiveVersion: 'TN RERA Rules, 2017',
    checklistGroup: 'Interest & Refund Parameters',
    verifiedStatus: 'Verified Reference',
  },
];

/**
 * Evaluates RERA Section 3(2)(a) statutory exemption eligibility carefully.
 * IMPORTANT:
 * - Statutory threshold is 500 sq. metres of land area OR 8 apartments inclusive of all phases.
 * - Never confuse 500 sq. metres (~5,381.96 sq. ft.) with 500 sq. feet (~46.45 sq. metres).
 * - Never blindly mark every independent house or small property as exempt without checking
 *   phased development, layout aggregation, and marketing/sale facts.
 */
export function evaluateExemptionStatus(input: {
  category: PropertyCategory;
  landExtentSqm: number;
  totalUnits: number;
  isPhasedDevelopment: boolean;
  renovationOnlyNoSale: boolean;
  areaSqFt: number;
}): ExemptionEvaluation {
  const LAND_THRESHOLD_SQM = 500;
  const UNIT_THRESHOLD = 8;

  if (input.renovationOnlyNoSale) {
    return {
      status: 'Potentially Exempt',
      provision: 'Section 3(2)(c), RERA Act 2016 (DEMO Evaluation)',
      reason:
        'Declared as renovation/repair/redevelopment not involving marketing, advertising, selling, or new allotment of any apartment, plot, or building.',
      evidenceRequired: [
        'Structural Repair Scope Declaration',
        'No-New-Allotment Undertaking',
        'Local Body Repair Permission',
      ],
      landThresholdSqm: LAND_THRESHOLD_SQM,
      unitThreshold: UNIT_THRESHOLD,
      actualLandSqm: input.landExtentSqm,
      actualUnits: input.totalUnits,
      isDemo: true,
    };
  }

  // Case 1: Exceeds either statutory threshold directly -> Registration Required
  if (input.landExtentSqm > LAND_THRESHOLD_SQM || input.totalUnits > UNIT_THRESHOLD) {
    const reasons: string[] = [];
    if (input.landExtentSqm > LAND_THRESHOLD_SQM) {
      reasons.push(
        `land extent (${input.landExtentSqm} sq. m.) exceeds the 500 sq. metres statutory ceiling`
      );
    }
    if (input.totalUnits > UNIT_THRESHOLD) {
      reasons.push(
        `total unit count (${input.totalUnits} units) exceeds the 8-apartment ceiling across phases`
      );
    }
    return {
      status: 'Registration Required',
      provision: 'Section 3(1) & Section 3(2)(a), RERA Act 2016 (DEMO Evaluation)',
      reason: `Prior registration is required because ${reasons.join(' and ')}. Note: statutory threshold is 500 sq. metres (approx. 5,382 sq. ft.), not 500 sq. feet.`,
      evidenceRequired: [
        'Form A / Registration Application',
        'TN Rule 3 Pre-Registration Dossier',
        'Section 4(2)(l)(D) Separate Account Declaration',
      ],
      landThresholdSqm: LAND_THRESHOLD_SQM,
      unitThreshold: UNIT_THRESHOLD,
      actualLandSqm: input.landExtentSqm,
      actualUnits: input.totalUnits,
      isDemo: true,
    };
  }

  // Case 2: Small unit/land area, BUT part of a phased layout/gated project or borderline commercial/plot ambiguity -> Requires Legal Review
  if (
    input.isPhasedDevelopment ||
    input.category === 'Residential Plot' ||
    input.category === 'Commercial Property'
  ) {
    return {
      status: 'Requires Legal Review',
      provision: 'Section 3(2)(a) Explanation & TN Rule 2, RERA Act 2016 (DEMO Evaluation)',
      reason: input.isPhasedDevelopment
        ? `Although this parcel shows ${input.landExtentSqm} sq. m. and ${input.totalUnits} unit(s), it is flagged as part of a phased or larger layout development. Under Section 3(2)(a), all phases must be aggregated before claiming exemption.`
        : `Although land extent is ${input.landExtentSqm} sq. m. (≤ 500 sq. m.) and units are ${input.totalUnits} (≤ 8), ${input.category.toLowerCase()} subdivisions or commercial marketing arrangements require legal verification of parent layout approvals and phase aggregation.`,
      evidenceRequired: [
        'Parent Layout Sanction & Phase Declaration',
        'DTCP / CMDA Sub-Division Order',
        'Combined Contiguous Land Area Certificate',
      ],
      landThresholdSqm: LAND_THRESHOLD_SQM,
      unitThreshold: UNIT_THRESHOLD,
      actualLandSqm: input.landExtentSqm,
      actualUnits: input.totalUnits,
      isDemo: true,
    };
  }

  // Case 3: Standalone project strictly <= 500 sq.m AND <= 8 units, non-phased
  return {
    status: 'Potentially Exempt',
    provision: 'Section 3(2)(a), RERA Act 2016 (DEMO Evaluation)',
    reason: `Both statutory conditions appear satisfied on submitted facts: total land area is ${input.landExtentSqm} sq. m. (≤ 500 sq. metres) AND total proposed units are ${input.totalUnits} (≤ 8 apartments), with no phased aggregation declared. (Built-up area is ${input.areaSqFt} sq. ft.; exemption turns on 500 sq. m. land area and ≤ 8 units, not 500 sq. ft.)`,
    evidenceRequired: [
      'Registered Land Title Deed proving land area ≤ 500 sq. m.',
      'Sanctioned Building Plan confirming ≤ 8 units',
      'Non-Phased Standalone Affidavit',
    ],
    landThresholdSqm: LAND_THRESHOLD_SQM,
    unitThreshold: UNIT_THRESHOLD,
    actualLandSqm: input.landExtentSqm,
    actualUnits: input.totalUnits,
    isDemo: true,
  };
}

export function getApplicableProvisionsForProject(
  project: ProjectRecord,
  includeAgentRules = false
): RegulatoryProvision[] {
  return REGULATORY_PROVISIONS.filter((prov) => {
    if (prov.agentOnly && !includeAgentRules) return false;
    // Always include Section 3 and 4 for threshold & registration context
    if (prov.provisionNumber === 'Section 3' || prov.provisionNumber === 'Section 4') return true;
    // If stage matches, include
    return prov.applicableStages.includes(project.stage);
  });
}
