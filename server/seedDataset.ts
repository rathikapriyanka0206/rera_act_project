import crypto from 'node:crypto';
import { evaluateExemptionStatus } from '../shared/legalFramework';
import {
  BuyerPaymentRecord,
  ComplianceCheckRecord,
  DisclosureRecord,
  DocumentRecord,
  FinancialAccountRecord,
  FinancialTransaction,
  ProjectRecord,
  ProjectStage,
  PropertyCategory,
  RiskAlertRecord,
  RiskSeverity,
} from '../shared/types';

export interface SeedDatabaseBundle {
  projects: ProjectRecord[];
  documents: DocumentRecord[];
  financialAccounts: FinancialAccountRecord[];
  financialTransactions: FinancialTransaction[];
  buyerPayments: BuyerPaymentRecord[];
  complianceChecks: ComplianceCheckRecord[];
  riskAlerts: RiskAlertRecord[];
  disclosures: DisclosureRecord[];
}

interface BuilderProfile {
  name: string;
  companyName: string;
  promoterType: 'Individual' | 'Private Limited' | 'Partnership' | 'LLP';
  maskedPan: string;
  headquarters: string;
}

const BUILDERS: BuilderProfile[] = [
  {
    name: 'Rathika Developers',
    companyName: 'Rathika Developers & Infra Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AADCRXXXX1F',
    headquarters: 'Adyar, Chennai',
  },
  {
    name: 'NANS Developers',
    companyName: 'NANS Urban Spaces LLP (DEMO)',
    promoterType: 'LLP',
    maskedPan: 'AABFNXXXX2K',
    headquarters: 'Velachery, Chennai',
  },
  {
    name: 'GreenNest Builders',
    companyName: 'GreenNest Eco Homes Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AAECGXXXX3M',
    headquarters: 'RS Puram, Coimbatore',
  },
  {
    name: 'UrbanSpace Developers',
    companyName: 'UrbanSpace Constructions Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AABCUXXXX4P',
    headquarters: 'Anna Nagar, Chennai',
  },
  {
    name: 'Prime Homes',
    companyName: 'Prime Homes & Estates Partnership (DEMO)',
    promoterType: 'Partnership',
    maskedPan: 'AAHFPXXXX5R',
    headquarters: 'Tambaram, Chennai',
  },
  {
    name: 'Skyline Constructions',
    companyName: 'Skyline Citadel Constructions Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AADCSXXXX6T',
    headquarters: 'OMR Sholinganallur, Chennai',
  },
  {
    name: 'Cauvery Crest Realty',
    companyName: 'Cauvery Crest Promoters Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AAECCXXXX7L',
    headquarters: 'Thillai Nagar, Tiruchirappalli',
  },
  {
    name: 'Marina Horizon Infra',
    companyName: 'Marina Horizon Infrastructure LLP (DEMO)',
    promoterType: 'LLP',
    maskedPan: 'AABFMXXXX8N',
    headquarters: 'Mylapore, Chennai',
  },
  {
    name: 'Kovai Heritage Estates',
    companyName: 'Kovai Heritage Estates Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AAECKXXXX9Q',
    headquarters: 'Peelamedu, Coimbatore',
  },
  {
    name: 'Madurai Meridian Builders',
    companyName: 'Madurai Meridian Homes Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AABCMXXXX1D',
    headquarters: 'KK Nagar, Madurai',
  },
  {
    name: 'Pallava Residency Group',
    companyName: 'Pallava Residency Developers LLP (DEMO)',
    promoterType: 'LLP',
    maskedPan: 'AAIFPXXXX2H',
    headquarters: 'Chromepet, Chengalpattu',
  },
  {
    name: 'Coromandel Citadel Promoters',
    companyName: 'Coromandel Citadel Promoters Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AADCCXXXX3J',
    headquarters: 'ECR Neelankarai, Chennai',
  },
  {
    name: 'Velachery Urban Living',
    companyName: 'Velachery Urban Living Partnership (DEMO)',
    promoterType: 'Partnership',
    maskedPan: 'AAGFVXXXX4B',
    headquarters: 'Madipakkam, Chennai',
  },
  {
    name: 'Nilgiri Stone & Timber Homes',
    companyName: 'Nilgiri Stone & Timber Homes LLP (DEMO)',
    promoterType: 'LLP',
    maskedPan: 'AAEFNXXXX5W',
    headquarters: 'Saravanampatti, Coimbatore',
  },
  {
    name: 'Thamirabarani Ventures',
    companyName: 'Thamirabarani Realty Ventures Pvt Ltd (DEMO)',
    promoterType: 'Private Limited',
    maskedPan: 'AABCTXXXX6Z',
    headquarters: 'Palayamkottai, Tirunelveli',
  },
];

const LOCATIONS = [
  { locality: 'Adyar', district: 'Chennai', pin: '600020', coords: '13.0012° N, 80.2565° E' },
  { locality: 'Velachery', district: 'Chennai', pin: '600042', coords: '12.9815° N, 80.2180° E' },
  { locality: 'Anna Nagar', district: 'Chennai', pin: '600040', coords: '13.0850° N, 80.2101° E' },
  { locality: 'Sholinganallur OMR', district: 'Chennai', pin: '600119', coords: '12.9010° N, 80.2279° E' },
  { locality: 'Porur', district: 'Chennai', pin: '600116', coords: '13.0382° N, 80.1565° E' },
  { locality: 'Tambaram West', district: 'Chengalpattu', pin: '600045', coords: '12.9249° N, 80.1000° E' },
  { locality: 'Kelambakkam', district: 'Chengalpattu', pin: '603103', coords: '12.7858° N, 80.2206° E' },
  { locality: 'RS Puram', district: 'Coimbatore', pin: '641002', coords: '11.0085° N, 76.9501° E' },
  { locality: 'Saravanampatti', district: 'Coimbatore', pin: '641035', coords: '11.0797° N, 77.0046° E' },
  { locality: 'Peelamedu', district: 'Coimbatore', pin: '641004', coords: '11.0283° N, 77.0029° E' },
  { locality: 'KK Nagar', district: 'Madurai', pin: '625020', coords: '9.9391° N, 78.1456° E' },
  { locality: 'Thillai Nagar', district: 'Tiruchirappalli', pin: '620018', coords: '10.8245° N, 78.6854° E' },
  { locality: 'Fairlands', district: 'Salem', pin: '636016', coords: '11.6745° N, 78.1462° E' },
  { locality: 'Palayamkottai', district: 'Tirunelveli', pin: '627002', coords: '8.7209° N, 77.7376° E' },
  { locality: 'Avadi', district: 'Tiruvallur', pin: '600054', coords: '13.1143° N, 80.0970° E' },
];

const STAGES: ProjectStage[] = [
  'Pre-registration',
  'Registration submitted',
  'Registered',
  'Construction',
  'Completion',
  'Handover',
];

function computeSha256(seedText: string): string {
  return crypto.createHash('sha256').update(seedText).digest('hex');
}

function classifyRisk(score: number): RiskSeverity {
  if (score <= 4) return 'Low';
  if (score <= 9) return 'Medium';
  if (score <= 16) return 'High';
  return 'Critical';
}

interface PropertyBlueprint {
  category: PropertyCategory;
  subType: string;
  bhkOrUnitType: string;
  areaSqFt: number;
  carpetAreaSqFt: number;
  landExtentSqm: number;
  plotDimensions?: string;
  totalUnits: number;
  blocks: number;
  floors: number;
  priceLakhs: number;
  isPhasedDevelopment: boolean;
  renovationOnlyNoSale: boolean;
  isJdaProject: boolean;
  nameSuffix: string;
}

function buildBlueprints(): PropertyBlueprint[] {
  const list: PropertyBlueprint[] = [];

  // 25 Independent Houses (including 10 explicitly below 500 sq.ft., 8 between 500-1000 sq.ft., 7 above 1000 sq.ft.)
  const smallHouseAreas = [360, 385, 410, 425, 440, 455, 465, 478, 488, 495];
  const smallHouseNames = [
    'Micro Courtyard Cottage',
    'Compact Heritage Home',
    'Pocket Studio Residence',
    'Starter Terrace House',
    'Garden Annex Dwelling',
    'Single-Bay Urban Home',
    'Courtyard Row House',
    'Compact Brick Residence',
    'Lane-Front Micro House',
    'Corner Pocket Dwelling',
  ];
  smallHouseAreas.forEach((sqft, idx) => {
    const isPhased = idx % 3 === 1; // Some are part of a phased layout -> Requires Legal Review!
    const landSqm = isPhased ? 145 : idx === 9 ? 540 : Math.round(sqft * 0.14 + 38);
    list.push({
      category: 'Independent House',
      subType: 'Below 500 sq. ft.',
      bhkOrUnitType: sqft < 430 ? '1 RK Compact House' : '1 BHK Independent House',
      areaSqFt: sqft,
      carpetAreaSqFt: Math.round(sqft * 0.84),
      landExtentSqm: landSqm,
      plotDimensions: '20ft x 24ft',
      totalUnits: isPhased ? 6 : 1,
      blocks: 1,
      floors: 1,
      priceLakhs: Math.round((sqft * 0.052 + 8) * 10) / 10,
      isPhasedDevelopment: isPhased,
      renovationOnlyNoSale: idx === 4,
      isJdaProject: false,
      nameSuffix: smallHouseNames[idx],
    });
  });

  const midHouseAreas = [560, 640, 710, 780, 825, 890, 940, 985];
  const midHouseNames = [
    'Veranda Family Home',
    'Sunlit Duplex Cottage',
    'Suburban Independent Home',
    'Terrace Garden Residence',
    'Twin-Bay Independent House',
    'East-Facing Ground House',
    'Porch & Lawn Home',
    'Courtyard G+1 Residence',
  ];
  midHouseAreas.forEach((sqft, idx) => {
    const isPhased = idx % 2 === 0;
    const landSqm = idx === 7 ? 620 : Math.round(sqft * 0.18 + 65);
    list.push({
      category: 'Independent House',
      subType: '500–1,000 sq. ft.',
      bhkOrUnitType: sqft < 750 ? '2 BHK Ground House' : '2 BHK G+1 House',
      areaSqFt: sqft,
      carpetAreaSqFt: Math.round(sqft * 0.83),
      landExtentSqm: landSqm,
      plotDimensions: '25ft x 35ft',
      totalUnits: isPhased ? 10 : 1,
      blocks: 1,
      floors: sqft < 750 ? 1 : 2,
      priceLakhs: Math.round((sqft * 0.058 + 14) * 10) / 10,
      isPhasedDevelopment: isPhased,
      renovationOnlyNoSale: false,
      isJdaProject: idx % 4 === 0,
      nameSuffix: midHouseNames[idx],
    });
  });

  const largeHouseAreas = [1180, 1340, 1520, 1750, 1980, 2210, 2450];
  const largeHouseNames = [
    'Signature Bungalow',
    'Corner Duplex Mansion',
    'Heritage Courtyard House',
    'Elevated Terrace Home',
    'Executive Townhouse',
    'Atrium Independent Villa-House',
    'Grand Veranda Residence',
  ];
  largeHouseAreas.forEach((sqft, idx) => {
    list.push({
      category: 'Independent House',
      subType: 'Above 1,000 sq. ft.',
      bhkOrUnitType: idx < 3 ? '3 BHK Duplex House' : '4 BHK Independent House',
      areaSqFt: sqft,
      carpetAreaSqFt: Math.round(sqft * 0.82),
      landExtentSqm: idx % 2 === 0 ? 580 + idx * 45 : 310 + idx * 18,
      plotDimensions: '30ft x 50ft',
      totalUnits: idx % 2 === 0 ? 12 : 4,
      blocks: 1,
      floors: idx < 4 ? 2 : 3,
      priceLakhs: Math.round((sqft * 0.068 + 25) * 10) / 10,
      isPhasedDevelopment: idx % 3 === 0,
      renovationOnlyNoSale: false,
      isJdaProject: idx % 2 === 1,
      nameSuffix: largeHouseNames[idx],
    });
  });

  // 30 Apartments (1 BHK, 2 BHK, 3 BHK, 4 BHK; mix of <=8 unit boutique blocks and multi-tower complexes)
  const aptConfigs = [
    { bhk: '1 BHK', area: 540, units: 6, blocks: 1, floors: 3, price: 34.5 },
    { bhk: '1 BHK', area: 615, units: 8, blocks: 1, floors: 4, price: 39.2 },
    { bhk: '1 BHK', area: 660, units: 24, blocks: 1, floors: 6, price: 42.8 },
    { bhk: '2 BHK', area: 890, units: 8, blocks: 1, floors: 4, price: 56.0 },
    { bhk: '2 BHK', area: 965, units: 16, blocks: 1, floors: 4, price: 62.5 },
    { bhk: '2 BHK', area: 1040, units: 36, blocks: 2, floors: 5, price: 69.0 },
    { bhk: '2 BHK', area: 1120, units: 48, blocks: 2, floors: 6, price: 74.5 },
    { bhk: '2 BHK', area: 1185, units: 64, blocks: 2, floors: 8, price: 81.0 },
    { bhk: '3 BHK', area: 1380, units: 18, blocks: 1, floors: 6, price: 96.0 },
    { bhk: '3 BHK', area: 1490, units: 40, blocks: 2, floors: 5, price: 108.5 },
    { bhk: '3 BHK', area: 1620, units: 72, blocks: 3, floors: 8, price: 124.0 },
    { bhk: '3 BHK', area: 1750, units: 96, blocks: 3, floors: 10, price: 138.0 },
    { bhk: '4 BHK', area: 2150, units: 28, blocks: 2, floors: 7, price: 178.0 },
    { bhk: '4 BHK', area: 2420, units: 56, blocks: 2, floors: 12, price: 215.0 },
    { bhk: '4 BHK', area: 2780, units: 84, blocks: 3, floors: 14, price: 265.0 },
  ];
  const aptNames = [
    'Residency',
    'Enclave',
    'Towers',
    'Heights',
    'Terraces',
    'Crest',
    'Court',
    'Grandeur',
    'Horizon',
    'Vista',
    'Boulevard',
    'Pinnacle',
    'Square',
    'Sanctuary',
    'Spire',
  ];
  for (let i = 0; i < 30; i++) {
    const cfg = aptConfigs[i % aptConfigs.length];
    const variance = (i >= 15 ? 45 : 0);
    const landSqm = cfg.units <= 8 ? 410 + (i % 4) * 15 : 950 + cfg.units * 22;
    list.push({
      category: 'Apartment',
      subType: `${cfg.bhk} Apartment`,
      bhkOrUnitType: `${cfg.bhk} (${cfg.units <= 8 ? 'Boutique Block' : 'Multi-Floor'})`,
      areaSqFt: cfg.area + variance,
      carpetAreaSqFt: Math.round((cfg.area + variance) * 0.72),
      landExtentSqm: landSqm,
      totalUnits: cfg.units,
      blocks: cfg.blocks,
      floors: cfg.floors,
      priceLakhs: cfg.price + (i >= 15 ? 4.5 : 0),
      isPhasedDevelopment: i % 7 === 0,
      renovationOnlyNoSale: false,
      isJdaProject: i % 3 === 0,
      nameSuffix: `${aptNames[i % aptNames.length]} ${i >= 15 ? 'Phase II' : 'Phase I'}`,
    });
  }

  // 15 Villas (Individual and Gated Community)
  const villaTitles = [
    'Palm Grove Villa',
    'Stonewood Gated Villa',
    'Banyan Courtyard Villa',
    'Coastal Breeze Villa',
    'Emerald Lawn Villa',
    'Serene Meadow Villa',
    'Teakwood Ridge Villa',
    'Lotus Pond Villa',
    'Orchid Cluster Villa',
    'Solstice Courtyard Villa',
    'Pebble Creek Villa',
    'Jasmine Pavilion Villa',
    'Windmill Crest Villa',
    'Cascade Terrace Villa',
    'Veridian Estate Villa',
  ];
  for (let i = 0; i < 15; i++) {
    const isGated = i >= 4;
    const area = 1650 + i * 115;
    const units = isGated ? 12 + (i % 5) * 8 : 3 + (i % 3);
    const landSqm = isGated ? 1400 + i * 180 : 380 + i * 25;
    list.push({
      category: 'Villa',
      subType: isGated ? 'Gated-Community Villa' : 'Individual Villa',
      bhkOrUnitType: area > 2400 ? '4 BHK Triplex Villa' : '3 BHK Duplex Villa',
      areaSqFt: area,
      carpetAreaSqFt: Math.round(area * 0.8),
      landExtentSqm: landSqm,
      plotDimensions: isGated ? '40ft x 60ft' : '30ft x 45ft',
      totalUnits: units,
      blocks: isGated ? Math.ceil(units / 10) : 1,
      floors: 2,
      priceLakhs: Math.round((area * 0.082 + 28) * 10) / 10,
      isPhasedDevelopment: i % 4 === 1,
      renovationOnlyNoSale: false,
      isJdaProject: i % 2 === 0,
      nameSuffix: villaTitles[i],
    });
  }

  // 15 Residential Plots
  const plotTitles = [
    'Avenue Layout',
    'Greenfield Plotted Enclave',
    'Bypass Corridor Plots',
    'Lakeview Garden Plots',
    'Metro Ring Plots',
    'Heritage Corner Plots',
    'Eastwood DTCP Layout',
    'Temple View Plots',
    'Knowledge Park Plots',
    'Riverfront Residential Layout',
    'Southern Meadows Layout',
    'Hillock View Plots',
    'Sunrise Avenue Plots',
    'Orchard Park Layout',
    'Highway Gate Plots',
  ];
  const plotDims = ['30ft x 40ft', '30ft x 50ft', '40ft x 60ft', '24ft x 40ft', '35ft x 50ft'];
  for (let i = 0; i < 15; i++) {
    const isSmallSubdivision = i < 3;
    const area = isSmallSubdivision ? 960 + i * 120 : 1200 + i * 160;
    const units = isSmallSubdivision ? 4 + i : 18 + i * 4;
    const landSqm = isSmallSubdivision ? 440 + i * 20 : 2200 + i * 420;
    list.push({
      category: 'Residential Plot',
      subType: isSmallSubdivision ? 'Small Approved Subdivision' : 'DTCP / CMDA Approved Layout',
      bhkOrUnitType: `${plotDims[i % plotDims.length]} Plot`,
      areaSqFt: area,
      carpetAreaSqFt: area,
      landExtentSqm: landSqm,
      plotDimensions: plotDims[i % plotDims.length],
      totalUnits: units,
      blocks: 1,
      floors: 0,
      priceLakhs: Math.round((area * 0.028 + 6) * 10) / 10,
      isPhasedDevelopment: i === 2 || i % 5 === 0,
      renovationOnlyNoSale: false,
      isJdaProject: i % 3 === 1,
      nameSuffix: plotTitles[i],
    });
  }

  // 15 Commercial Properties
  const commTitles = [
    'Arcade Retail Shops',
    'Tech Corridor Office Suites',
    'Central Business Hub',
    'High-Street Commercial Plaza',
    'FinTech Workspace Centre',
    'Junction Retail Galleries',
    'Trade Point Offices',
    'Gateway Commercial Chambers',
    'Boulevard Showroom Block',
    'Logistics & Office Park',
    'Harbour View Business Suites',
    'Metro Commercial Arcade',
    'Avenue Corner Retail',
    'Enterprise Tower Annex',
    'Civic Square Offices',
  ];
  for (let i = 0; i < 15; i++) {
    const isSmallShop = i < 3;
    const area = isSmallShop ? 430 + i * 35 : 850 + i * 240;
    const units = isSmallShop ? 5 + i : 14 + i * 3;
    const landSqm = isSmallShop ? 390 + i * 30 : 1100 + i * 210;
    list.push({
      category: 'Commercial Property',
      subType: isSmallShop ? 'Retail Shop Unit' : i % 2 === 0 ? 'IT / Office Suite' : 'Commercial Complex',
      bhkOrUnitType: isSmallShop ? 'Ground Retail Shop' : 'Grade-A Commercial Floor',
      areaSqFt: area,
      carpetAreaSqFt: Math.round(area * 0.78),
      landExtentSqm: landSqm,
      totalUnits: units,
      blocks: i > 8 ? 2 : 1,
      floors: isSmallShop ? 2 : 4 + (i % 6),
      priceLakhs: Math.round((area * 0.095 + 18) * 10) / 10,
      isPhasedDevelopment: i % 4 === 0,
      renovationOnlyNoSale: false,
      isJdaProject: i % 3 === 0,
      nameSuffix: commTitles[i],
    });
  }

  return list;
}

export function generateSeedDataset(): SeedDatabaseBundle {
  const blueprints = buildBlueprints();
  const projects: ProjectRecord[] = [];
  const documents: DocumentRecord[] = [];
  const financialAccounts: FinancialAccountRecord[] = [];
  const financialTransactions: FinancialTransaction[] = [];
  const buyerPayments: BuyerPaymentRecord[] = [];
  const complianceChecks: ComplianceCheckRecord[] = [];
  const riskAlerts: RiskAlertRecord[] = [];
  const disclosures: DisclosureRecord[] = [];

  blueprints.forEach((bp, idx) => {
    const num = idx + 1;
    const id = `PROP-${String(num).padStart(3, '0')}`;
    const builder = BUILDERS[idx % BUILDERS.length];
    const loc = LOCATIONS[(idx * 3 + Math.floor(idx / 5)) % LOCATIONS.length];
    const stage: ProjectStage =
      bp.renovationOnlyNoSale
        ? 'Completion'
        : STAGES[(idx * 2 + 1) % STAGES.length];

    const exemption = evaluateExemptionStatus({
      category: bp.category,
      landExtentSqm: bp.landExtentSqm,
      totalUnits: bp.totalUnits,
      isPhasedDevelopment: bp.isPhasedDevelopment,
      renovationOnlyNoSale: bp.renovationOnlyNoSale,
      areaSqFt: bp.areaSqFt,
    });

    const projectName = `${builder.name.split(' ')[0]} ${bp.nameSuffix} #${num}`;
    const surveyNumber = `S.No. ${112 + idx}/${(idx % 4) + 1}A${idx % 2 === 0 ? ', ' + (113 + idx) + '/2B' : ''}`;
    const regNumber =
      exemption.status === 'Potentially Exempt'
        ? `EXEMPT-EVAL-TN/DEMO/${2024 + (idx % 3)}/${String(num).padStart(4, '0')}`
        : `TN/DEMO/${String(10 + (idx % 25)).padStart(2, '0')}/Building/${String(1000 + num)}/${2023 + (idx % 4)}`;

    const progressMap: Record<ProjectStage, number> = {
      'Pre-registration': 5,
      'Registration submitted': 12,
      Registered: 28,
      Construction: 54 + (idx % 30),
      Completion: 94,
      Handover: 100,
    };

    const availableUnits =
      stage === 'Handover'
        ? Math.min(1, bp.totalUnits)
        : Math.max(1, Math.round(bp.totalUnits * (0.25 + (idx % 5) * 0.12)));

    const priceDisplay =
      bp.priceLakhs >= 100
        ? `₹${(bp.priceLakhs / 100).toFixed(2)} Cr`
        : `₹${bp.priceLakhs.toFixed(1)} Lakhs`;

    const project: ProjectRecord = {
      id,
      isDemo: true,
      projectName,
      category: bp.category,
      subType: bp.subType,
      bhkOrUnitType: bp.bhkOrUnitType,
      areaSqFt: bp.areaSqFt,
      carpetAreaSqFt: bp.carpetAreaSqFt,
      landExtentSqm: bp.landExtentSqm,
      plotDimensions: bp.plotDimensions,
      totalUnits: bp.totalUnits,
      availableUnits,
      blocks: bp.blocks,
      floors: bp.floors,
      priceLakhs: bp.priceLakhs,
      priceDisplay,
      promoterName: builder.name,
      companyName: builder.companyName,
      promoterType: builder.promoterType,
      maskedPan: builder.maskedPan,
      address: `Plot ${14 + idx}, ${loc.locality} Main Road, ${loc.district}`,
      locality: loc.locality,
      district: loc.district,
      state: 'Tamil Nadu',
      pinCode: loc.pin,
      surveyNumber,
      coordinates: loc.coords,
      approvedParking:
        bp.category === 'Residential Plot'
          ? 'Open Layout Bays per DTCP Norms'
          : `${Math.max(1, Math.round(bp.totalUnits * 1.1))} Covered & Stilt Slots (Rule 3(1)(h))`,
      planningApproval: `CMDA / DTCP Demo Sanction PP/DEMO/${2022 + (idx % 4)}/${300 + num}`,
      buildingApproval:
        bp.category === 'Residential Plot'
          ? `Layout Permit LP/DEMO/${2023 + (idx % 3)}/${50 + num}`
          : `Corporation Building Permit BA/DEMO/${2023 + (idx % 3)}/${700 + num}`,
      nocDetails:
        bp.floors >= 6
          ? 'Fire & Rescue NOC, Airport Height NOC, Metro Water NOC (DEMO)'
          : 'Local Body Water & Drainage NOC, Electrical Safety NOC (DEMO)',
      isJdaProject: bp.isJdaProject,
      isPhasedDevelopment: bp.isPhasedDevelopment,
      renovationOnlyNoSale: bp.renovationOnlyNoSale,
      registrationNumber: regNumber,
      registrationDate: `2024-0${(idx % 9) + 1}-15`,
      registrationValidity: `2028-0${(idx % 9) + 1}-14`,
      expectedCompletion: `2027-12-30`,
      actualProgressPercent: progressMap[stage],
      stage,
      exemption,
      milestones: [
        {
          id: `${id}-MS-1`,
          title: 'Land Title & Encumbrance Verification',
          stage: 'Pre-registration',
          targetDate: '2024-01-20',
          completedDate: '2024-01-18',
          status: 'Completed',
        },
        {
          id: `${id}-MS-2`,
          title: 'Planning & Building Sanction Approval',
          stage: 'Registration submitted',
          targetDate: '2024-04-10',
          completedDate: stage === 'Pre-registration' ? undefined : '2024-04-08',
          status: stage === 'Pre-registration' ? 'In Progress' : 'Completed',
        },
        {
          id: `${id}-MS-3`,
          title: 'Structural Superstructure & MEP Rough-In',
          stage: 'Construction',
          targetDate: '2026-09-30',
          completedDate: stage === 'Completion' || stage === 'Handover' ? '2026-08-22' : undefined,
          status:
            stage === 'Completion' || stage === 'Handover'
              ? 'Completed'
              : stage === 'Construction'
              ? 'In Progress'
              : 'Scheduled',
        },
        {
          id: `${id}-MS-4`,
          title: 'Completion Certificate & Association Handover',
          stage: 'Handover',
          targetDate: '2027-12-30',
          completedDate: stage === 'Handover' ? '2026-11-12' : undefined,
          status: stage === 'Handover' ? 'Completed' : 'Scheduled',
        },
      ],
      editHistory: [
        {
          id: `${id}-EH-1`,
          timestamp: '2026-10-12T09:15:00Z',
          actorName: builder.name,
          actorRole: 'builder',
          fieldChanged: 'Actual Progress %',
          previousValue: `${Math.max(0, progressMap[stage] - 8)}%`,
          newValue: `${progressMap[stage]}%`,
        },
      ],
      imageVariant: (idx % 6) + 1,
      highlights: [
        `${bp.areaSqFt.toLocaleString()} sq. ft. built-up · ${bp.landExtentSqm} sq. m. land`,
        `${bp.bhkOrUnitType} · ${bp.totalUnits} total unit(s)`,
        `DEMO Status: ${exemption.status}`,
      ],
      createdAt: '2025-01-15T10:00:00Z',
      updatedAt: '2026-11-28T14:30:00Z',
    };

    projects.push(project);

    // Deterministic mismatch/missing edge cases on select projects so verification & radar workflows shine
    const hasSurveyMismatch = idx % 5 === 1;
    const hasMissingApprovalDoc = idx % 6 === 2;
    const hasFinancialPending = idx % 4 === 3;
    const cleanProject = !hasSurveyMismatch && !hasMissingApprovalDoc && !hasFinancialPending;

    // Helper to create rich populated documents for every single project
    const makeDoc = (params: {
      suffix: string;
      title: string;
      documentType: string;
      domainCategory: DocumentRecord['domainCategory'];
      classification: DocumentRecord['classification'];
      legalReference: string;
      issueDate: string;
      validityDate: string;
      fileName: string;
      outcome: DocumentRecord['verificationOutcome'];
      surveyOverride?: string;
      promoterOverride?: string;
      mismatchAlerts?: string[];
      missingInfoAlerts?: string[];
      sampleDocumentBody: string;
      isPanDemo?: boolean;
    }): DocumentRecord => {
      const docId = `${id}-DOC-${params.suffix}`;
      const prevHash = computeSha256(`${docId}-v1-genesis`);
      const currHash = computeSha256(`${docId}-${params.fileName}-${params.issueDate}`);
      const surveyUsed = params.surveyOverride ?? project.surveyNumber;
      const promoterUsed = params.promoterOverride ?? project.promoterName;

      return {
        id: docId,
        projectId: id,
        isDemo: true,
        title: params.title,
        documentType: params.documentType,
        domainCategory: params.domainCategory,
        classification: params.classification,
        legalReference: params.legalReference,
        issueDate: params.issueDate,
        validityDate: params.validityDate,
        fileName: params.fileName,
        mimeType: 'application/pdf',
        fileSizeKb: 240 + ((idx * 17 + params.suffix.length * 31) % 720),
        verificationOutcome: params.outcome,
        extractedFields: {
          projectName: project.projectName,
          promoterName: promoterUsed,
          surveyNumber: surveyUsed,
          landExtent: `${project.landExtentSqm} sq. m.`,
          dates: `Issued ${params.issueDate} / Valid ${params.validityDate}`,
          registrationNumber: project.registrationNumber,
          address: project.address,
          panMasked: project.maskedPan,
          accountMasked: `XXXX-XXXX-${String(4100 + num)}`,
        },
        ocrRawText: `[DEMO OCR EXTRACT — ${params.documentType.toUpperCase()}]\nProject: ${project.projectName}\nPromoter: ${promoterUsed}\nPAN (Masked Demo): ${project.maskedPan}\nSurvey No: ${surveyUsed}\nLand Extent: ${project.landExtentSqm} sq. metres\nLocation: ${project.address}, Tamil Nadu - ${project.pinCode}\nRef: ${project.registrationNumber}\n${params.sampleDocumentBody}`,
        crossChecks: [
          {
            field: 'Promoter Name',
            documentValue: promoterUsed,
            projectRecordValue: project.promoterName,
            matched: promoterUsed === project.promoterName,
            note:
              promoterUsed === project.promoterName
                ? 'Matches registered promoter entity'
                : 'Entity spelling discrepancy flagged',
          },
          {
            field: 'Survey Number',
            documentValue: surveyUsed,
            projectRecordValue: project.surveyNumber,
            matched: surveyUsed === project.surveyNumber,
            note:
              surveyUsed === project.surveyNumber
                ? 'Matches land parcel record'
                : 'Survey sub-division mismatch detected against project record',
          },
          {
            field: 'Land Extent',
            documentValue: `${project.landExtentSqm} sq. m.`,
            projectRecordValue: `${project.landExtentSqm} sq. m.`,
            matched: true,
            note: 'Consistent with project land register',
          },
        ],
        mismatchAlerts: params.mismatchAlerts ?? [],
        missingInfoAlerts: params.missingInfoAlerts ?? [],
        sampleDocumentBody: params.sampleDocumentBody,
        isPanDemo: params.isPanDemo,
        hash: currHash,
        previousHash: prevHash,
        integrityVerified: true,
        versions: [
          {
            version: 1,
            uploadedAt: '2026-06-14T11:20:00Z',
            uploadedBy: project.promoterName,
            fileName: params.fileName.replace('.pdf', '_v1.pdf'),
            fileHash: prevHash,
            previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
            notes: 'Initial demonstration upload',
          },
          {
            version: 2,
            uploadedAt: '2026-10-18T15:05:00Z',
            uploadedBy: project.promoterName,
            fileName: params.fileName,
            fileHash: currHash,
            previousHash: prevHash,
            notes: 'Updated signed prototype record',
          },
        ],
        uploadedAt: '2026-10-18T15:05:00Z',
      };
    };

    // Promoter Documents (including clickable DEMO PAN!)
    documents.push(
      makeDoc({
        suffix: 'PAN',
        title: `Promoter PAN Card (DEMO) — ${builder.name}`,
        documentType: 'Promoter PAN Card',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(a)',
        issueDate: '2019-07-12',
        validityDate: 'Permanent (Masked Demo)',
        fileName: `${id}_promoter_pan_demo.pdf`,
        outcome: 'Passed configured checks',
        isPanDemo: true,
        sampleDocumentBody: `INCOME TAX DEPARTMENT (SIMULATED ACADEMIC DEMO CARD)\nName: ${builder.companyName}\nMasked Demo PAN: ${builder.maskedPan}\nStatus: Fictional Academic Prototype — Not a Real PAN`,
      }),
      makeDoc({
        suffix: 'BAL',
        title: 'Audited Balance Sheet (FY 2025–26 Demo)',
        documentType: 'Audited Balance Sheet',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(b)',
        issueDate: '2026-09-20',
        validityDate: '2027-03-31',
        fileName: `${id}_audited_balance_sheet.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Statutory Auditor Summary (DEMO): Net worth verified for ${builder.companyName}. Fixed assets & project work-in-progress reconciled for ${projectName}.`,
      }),
      makeDoc({
        suffix: 'DEED',
        title: 'Registered Land Title Deed',
        documentType: 'Land Title Deed',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(c) · Sec 4(2)(l)(A)',
        issueDate: '2023-11-04',
        validityDate: 'Perpetual Title Record',
        fileName: `${id}_land_title_deed.pdf`,
        outcome: hasSurveyMismatch ? 'Potential mismatch' : 'Passed configured checks',
        surveyOverride: hasSurveyMismatch ? `S.No. ${900 + idx}/9Z (Unreconciled)` : undefined,
        mismatchAlerts: hasSurveyMismatch
          ? [
              `OCR extracted survey number S.No. ${900 + idx}/9Z differs from project master record ${project.surveyNumber}.`,
            ]
          : [],
        sampleDocumentBody: `Sub-Registrar Office ${loc.district} (DEMO DEED No. ${2100 + num}/2023). Land extent ${project.landExtentSqm} sq. metres situated at ${project.address}.`,
      }),
      makeDoc({
        suffix: 'EC',
        title: 'Encumbrance Certificate (EC 30-Year Demo)',
        documentType: 'Encumbrance Certificate',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(d)',
        issueDate: '2026-10-02',
        validityDate: '2027-04-02',
        fileName: `${id}_encumbrance_certificate.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Encumbrance search period 01-Jan-1996 to 01-Oct-2026 for ${project.surveyNumber}, ${loc.locality}. Zero undisclosed mortgage charges recorded (DEMO).`,
      })
    );

    if (project.isJdaProject) {
      documents.push(
        makeDoc({
          suffix: 'JDA',
          title: 'Joint Development Agreement & Landowner Consent',
          documentType: 'Development Agreement & Consent',
          domainCategory: 'Promoter Document',
          classification: 'Conditional requirement',
          legalReference: 'TN Rule 3(1)(e)',
          issueDate: '2024-02-18',
          validityDate: '2029-02-17',
          fileName: `${id}_jda_consent.pdf`,
          outcome: 'Passed configured checks',
          sampleDocumentBody: `Registered JDA & Power of Attorney consent signed between Landowner Trust (DEMO) and ${builder.companyName} for ${project.landExtentSqm} sq. m.`,
        })
      );
    }

    documents.push(
      makeDoc({
        suffix: 'COORD',
        title: 'Geo-Tagged Project Coordinates & Boundary Sketch',
        documentType: 'Project Coordinates',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(f)',
        issueDate: '2025-02-10',
        validityDate: 'Project Lifecycle',
        fileName: `${id}_coordinates.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Centroid Coordinates: ${project.coordinates}. Survey boundary vertices verified against FMB sketch (DEMO).`,
      }),
      makeDoc({
        suffix: 'PLAN',
        title: 'Approved Building / Layout Plan & Sanction Permit',
        documentType: 'Approved Plan & Building Approval',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(g)',
        issueDate: '2024-05-14',
        validityDate: '2029-05-13',
        fileName: `${id}_approved_plan.pdf`,
        outcome: hasMissingApprovalDoc ? 'Missing information' : 'Passed configured checks',
        missingInfoAlerts: hasMissingApprovalDoc
          ? ['Fire/Utility NOC annexure signature page is missing from scanned PDF packet.']
          : [],
        sampleDocumentBody: `Planning Permit: ${project.planningApproval}. Building Approval: ${project.buildingApproval}. Sanctioned configuration: ${project.blocks} block(s), ${project.floors} floor(s), ${project.totalUnits} unit(s).`,
      }),
      makeDoc({
        suffix: 'NOC',
        title: 'Applicable Statutory NOCs & Parking Allocation',
        documentType: 'NOCs & Approved Parking Details',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(g)-(h)',
        issueDate: '2024-06-22',
        validityDate: '2028-06-22',
        fileName: `${id}_noc_parking.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `NOCs: ${project.nocDetails}. Parking: ${project.approvedParking}.`,
      }),
      makeDoc({
        suffix: 'TECH',
        title: 'Structural Stability Certificate & MEP Drawings',
        documentType: 'Structural & Electrical/Plumbing Drawings',
        domainCategory: 'Promoter Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 3(1)(i)',
        issueDate: '2025-03-08',
        validityDate: 'Project Completion',
        fileName: `${id}_structural_mep.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Certified Structural Engineer stability report (Seismic Zone III - Chennai/TN compliance) with Electrical & Plumbing schematics for ${projectName}.`,
      })
    );

    // Financial Documents
    const totalCollections = Math.round(bp.priceLakhs * 100000 * Math.max(1, bp.totalUnits - availableUnits) * 0.45);
    const seventyPool = Math.round(totalCollections * 0.7);
    const withdrawn = Math.round(seventyPool * (hasFinancialPending ? 0.92 : 0.68));
    const certifiedExp = Math.round(seventyPool * (hasFinancialPending ? 0.78 : 0.72));

    documents.push(
      makeDoc({
        suffix: 'BANK',
        title: 'Separate Project Bank Account Declaration & Statement',
        documentType: 'Separate Project Bank Account',
        domainCategory: 'Financial Document',
        classification: 'Statutory requirement',
        legalReference: 'Central Act Sec 4(2)(l)(D)',
        issueDate: '2026-10-30',
        validityDate: 'Quarterly Rolling',
        fileName: `${id}_separate_bank_statement.pdf`,
        outcome: hasFinancialPending ? 'Requires human review' : 'Passed configured checks',
        mismatchAlerts: hasFinancialPending
          ? ['Cumulative withdrawals exceed certified cost-incurred percentage by ₹' + ((withdrawn - certifiedExp) / 100000).toFixed(2) + ' Lakhs (DEMO alert).']
          : [],
        sampleDocumentBody: `Separate Designated Project Account (Sec 4(2)(l)(D)) — Demo Bank of Tamil Nadu, A/C XXXX-XXXX-${4100 + num}. Total Collections: ₹${totalCollections.toLocaleString('en-IN')}; 70% Statutory Pool: ₹${seventyPool.toLocaleString('en-IN')}.`,
      }),
      makeDoc({
        suffix: 'ENG',
        title: 'Project Engineer Certificate (Cost Incurred)',
        documentType: 'Engineer Certificate',
        domainCategory: 'Financial Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 5',
        issueDate: '2026-10-15',
        validityDate: '2027-01-15',
        fileName: `${id}_engineer_cert.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Form-2 Demo Engineer Certificate: Certified civil & structural cost incurred = ₹${certifiedExp.toLocaleString('en-IN')} at ${project.actualProgressPercent}% physical progress.`,
      }),
      makeDoc({
        suffix: 'ARCH',
        title: 'Project Architect Certificate (% Completion)',
        documentType: 'Architect Certificate',
        domainCategory: 'Financial Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 5',
        issueDate: '2026-10-16',
        validityDate: '2027-01-16',
        fileName: `${id}_architect_cert.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Form-1 Demo Architect Certificate: Sanctioned plan adherence verified; stage progress certified at ${project.actualProgressPercent}% for ${projectName}.`,
      }),
      makeDoc({
        suffix: 'CA',
        title: 'Chartered Accountant Certificate (Withdrawal Audit)',
        documentType: 'Chartered Accountant Certificate',
        domainCategory: 'Financial Document',
        classification: 'Statutory requirement',
        legalReference: 'TN Rule 5',
        issueDate: '2026-10-18',
        validityDate: '2027-01-18',
        fileName: `${id}_ca_cert.pdf`,
        outcome: hasFinancialPending ? 'Requires human review' : 'Passed configured checks',
        sampleDocumentBody: `Form-3 Demo CA Certificate: Verified deposits into Sec 4(2)(l)(D) account = ₹${seventyPool.toLocaleString('en-IN')}; cumulative withdrawals = ₹${withdrawn.toLocaleString('en-IN')}.`,
      })
    );

    // Buyer Documents
    documents.push(
      makeDoc({
        suffix: 'ALLOT',
        title: 'Sample Allottee Allotment Letter',
        documentType: 'Allotment Letter',
        domainCategory: 'Buyer Document',
        classification: 'Supporting evidence',
        legalReference: 'Central Act Sec 11(3) & Sec 13',
        issueDate: '2025-08-12',
        validityDate: 'Active Allotment',
        fileName: `${id}_allotment_letter.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Allotment Letter (DEMO) issued to Allottee Aravindh K (Sample Buyer) for Unit ${bp.blocks > 1 ? 'B2-402' : 'U-102'} (${bp.areaSqFt} sq.ft., ${bp.bhkOrUnitType}) at ${priceDisplay}.`,
      }),
      makeDoc({
        suffix: 'AFS',
        title: 'Registered Agreement for Sale (Model TN Rule 9)',
        documentType: 'Agreement for Sale',
        domainCategory: 'Buyer Document',
        classification: 'Statutory requirement',
        legalReference: 'Central Act Sec 13 · TN Rule 9',
        issueDate: '2025-09-05',
        validityDate: 'Until Conveyance',
        fileName: `${id}_agreement_for_sale.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Model Agreement for Sale under TN Rule 9 specifying carpet area ${project.carpetAreaSqFt} sq.ft., consideration ${priceDisplay}, and possession target ${project.expectedCompletion}.`,
      }),
      makeDoc({
        suffix: 'RCPT',
        title: 'Buyer Milestone Payment Receipts & Demand Letter',
        documentType: 'Payment Receipts & Demand Letters',
        domainCategory: 'Buyer Document',
        classification: 'Supporting evidence',
        legalReference: 'Central Act Sec 19',
        issueDate: '2026-09-14',
        validityDate: 'Financial Record',
        fileName: `${id}_buyer_receipts.pdf`,
        outcome: 'Passed configured checks',
        sampleDocumentBody: `Demand Note #DN-${num}03 and Receipt #RCP-${num}03 acknowledged for Booking + Plinth + Slab milestone tranches (DEMO).`,
      })
    );

    if (stage === 'Completion' || stage === 'Handover') {
      documents.push(
        makeDoc({
          suffix: 'HAND',
          title: 'Possession Communication & Association Handover Record',
          documentType: 'Possession & Handover Record',
          domainCategory: 'Buyer Document',
          classification: 'Statutory requirement',
          legalReference: 'Central Act Sec 17 · TN Rule 10',
          issueDate: '2026-11-01',
          validityDate: 'Permanent Record',
          fileName: `${id}_possession_handover.pdf`,
          outcome: 'Passed configured checks',
          sampleDocumentBody: `Possession offer letter and common-area handover minutes executed with the Allottees Association (DEMO).`,
        })
      );
    }

    // Financial Account & Transactions
    financialAccounts.push({
      projectId: id,
      bankName: idx % 2 === 0 ? 'Tamilnad Demo Mercantile Bank' : 'Chennai Prototype Scheduled Bank',
      branchName: `${loc.locality} Main Branch`,
      maskedAccountNumber: `XXXX-XXXX-${String(4100 + num)}`,
      ifscMasked: `TDMB000${String(100 + (idx % 90))}`,
      accountType: 'Separate Project Account — Sec 4(2)(l)(D)',
      totalCollectionsInr: totalCollections,
      seventyPercentAllocatedInr: seventyPool,
      withdrawnAmountInr: withdrawn,
      certifiedExpenditureInr: certifiedExp,
      balanceRemainingInr: Math.max(0, seventyPool - withdrawn),
      engineerCertStatus: 'Verified',
      architectCertStatus: 'Verified',
      caCertStatus: hasFinancialPending ? 'Pending' : 'Verified',
      lastUpdated: '2026-11-28',
    });

    financialTransactions.push(
      {
        id: `${id}-TX-1`,
        projectId: id,
        date: '2026-07-15',
        type: 'Collection (70% Pool)',
        amountInr: Math.round(seventyPool * 0.6),
        reference: `DEP-70-${num}01`,
        description: '70% statutory allottee collections deposited per Sec 4(2)(l)(D)',
      },
      {
        id: `${id}-TX-2`,
        projectId: id,
        date: '2026-09-22',
        type: 'Collection (70% Pool)',
        amountInr: Math.round(seventyPool * 0.4),
        reference: `DEP-70-${num}02`,
        description: 'Quarterly milestone collections credited to separate project account',
      },
      {
        id: `${id}-TX-3`,
        projectId: id,
        date: '2026-10-19',
        type: 'Certified Withdrawal',
        amountInr: withdrawn,
        reference: `WDR-R5-${num}01`,
        supportingCertificate: `ENG/ARCH/CA Cert Batch #${num}`,
        description: 'Withdrawal recorded against TN Rule 5 professional certificates',
      },
      {
        id: `${id}-TX-4`,
        projectId: id,
        date: '2026-10-25',
        type: 'Construction Expenditure',
        amountInr: certifiedExp,
        reference: `EXP-CW-${num}04`,
        description: 'Civil structure, steel, concrete & MEP expenditure ledger',
      }
    );

    // Buyer Payment Schedule
    const unitPriceInr = Math.round(bp.priceLakhs * 100000);
    buyerPayments.push(
      {
        id: `${id}-BP-1`,
        projectId: id,
        buyerName: 'Aravindh K (Demo Allottee)',
        unitNumber: bp.blocks > 1 ? 'B2-402' : 'U-102',
        installmentTitle: '10% Booking & Allotment Deposit (Sec 13 Cap)',
        dueDate: '2025-08-15',
        paidDate: '2025-08-14',
        amountDueInr: Math.round(unitPriceInr * 0.1),
        amountPaidInr: Math.round(unitPriceInr * 0.1),
        receiptNumber: `RCP-${num}-01`,
        demandLetterRef: `DL-${num}-01`,
        reconciliationStatus: 'Reconciled',
      },
      {
        id: `${id}-BP-2`,
        projectId: id,
        buyerName: 'Aravindh K (Demo Allottee)',
        unitNumber: bp.blocks > 1 ? 'B2-402' : 'U-102',
        installmentTitle: '25% Agreement for Sale & Plinth Milestone',
        dueDate: '2025-11-30',
        paidDate: '2025-11-29',
        amountDueInr: Math.round(unitPriceInr * 0.25),
        amountPaidInr: Math.round(unitPriceInr * 0.25),
        receiptNumber: `RCP-${num}-02`,
        demandLetterRef: `DL-${num}-02`,
        reconciliationStatus: 'Reconciled',
      },
      {
        id: `${id}-BP-3`,
        projectId: id,
        buyerName: 'Aravindh K (Demo Allottee)',
        unitNumber: bp.blocks > 1 ? 'B2-402' : 'U-102',
        installmentTitle: '20% Superstructure Slab Demand',
        dueDate: '2026-12-20',
        paidDate: idx % 3 === 0 ? undefined : '2026-11-18',
        amountDueInr: Math.round(unitPriceInr * 0.2),
        amountPaidInr: idx % 3 === 0 ? 0 : Math.round(unitPriceInr * 0.2),
        receiptNumber: idx % 3 === 0 ? undefined : `RCP-${num}-03`,
        demandLetterRef: `DL-${num}-03`,
        reconciliationStatus: idx % 3 === 0 ? 'Pending Receipt' : 'Reconciled',
      }
    );

    // Compliance Checks (strictly calculated from actual project docs & financial evidence)
    complianceChecks.push(
      {
        id: `${id}-CHK-1`,
        projectId: id,
        provision: 'Section 3(2)(a)',
        legalSource: 'Central Act',
        requirement: 'Applicability & Exemption Threshold Check (500 sq.m / 8 units)',
        evidenceSummary: `Evaluated: ${exemption.status} (${bp.landExtentSqm} sq.m, ${bp.totalUnits} units)`,
        lastCheckedDate: '2026-11-25',
        status: exemption.status === 'Requires Legal Review' ? 'Requires Review' : 'Completed',
        responsibleRole: 'Promoter',
        correctiveAction:
          exemption.status === 'Requires Legal Review'
            ? 'Submit parent layout phase-aggregation affidavit for legal review.'
            : undefined,
      },
      {
        id: `${id}-CHK-2`,
        projectId: id,
        provision: 'TN Rule 3(1)(a)-(d)',
        legalSource: 'TN Rules',
        requirement: 'Promoter PAN, Balance Sheet, Land Title & Encumbrance Verification',
        evidenceSummary: hasSurveyMismatch
          ? 'Land Title Deed S.No. mismatch flagged during cross-verification'
          : 'PAN, Audited Balance Sheet, Title Deed, and EC verified',
        lastCheckedDate: '2026-11-26',
        status: hasSurveyMismatch ? 'Requires Review' : 'Completed',
        responsibleRole: 'Promoter',
        correctiveAction: hasSurveyMismatch
          ? 'Upload corrected Land Title / FMB extract matching project survey number.'
          : undefined,
      },
      {
        id: `${id}-CHK-3`,
        projectId: id,
        provision: 'TN Rule 3(1)(g)-(i)',
        legalSource: 'TN Rules',
        requirement: 'Sanctioned Building/Layout Plan, NOCs & Structural Stability Drawings',
        evidenceSummary: hasMissingApprovalDoc
          ? 'Approved Plan missing Fire/Utility NOC annexure signature page'
          : 'Sanctioned plan, NOCs, parking & MEP drawings attached',
        lastCheckedDate: '2026-11-26',
        status: hasMissingApprovalDoc ? 'Overdue' : 'Completed',
        responsibleRole: 'Promoter',
        correctiveAction: hasMissingApprovalDoc
          ? 'Upload complete signed NOC annexure page and re-run completeness check.'
          : undefined,
      },
      {
        id: `${id}-CHK-4`,
        projectId: id,
        provision: 'Section 4(2)(l)(D) & TN Rule 5',
        legalSource: 'Central Act',
        requirement: '70% Separate Project Account Deposit & Triple Certificate Withdrawal Check',
        evidenceSummary: hasFinancialPending
          ? 'Withdrawal exceeds certified expenditure; CA certificate pending reconciliation'
          : '70% deposit pool and Engineer/Architect/CA certificates reconciled',
        lastCheckedDate: '2026-11-27',
        status: hasFinancialPending ? 'Pending' : 'Completed',
        responsibleRole: 'Promoter',
        correctiveAction: hasFinancialPending
          ? 'Obtain updated CA reconciliation certificate under TN Rule 5 before further withdrawal.'
          : undefined,
      },
      {
        id: `${id}-CHK-5`,
        projectId: id,
        provision: 'Section 11 & TN Rule 17',
        legalSource: 'TN Rules',
        requirement: 'Quarterly Project Progress & Booking Inventory Disclosure',
        evidenceSummary: `Q3 2026 disclosure recorded (${project.actualProgressPercent}% progress)`,
        lastCheckedDate: '2026-11-28',
        status: stage === 'Pre-registration' ? 'Pending' : 'Completed',
        responsibleRole: 'Promoter',
      }
    );

    // Risk Alerts (genuine records linked to document/financial issues; clean projects have 0 alerts!)
    if (!cleanProject) {
      if (hasSurveyMismatch) {
        const l = 4;
        const im = 4;
        const score = l * im;
        riskAlerts.push({
          id: `${id}-RSK-1`,
          projectId: id,
          title: 'Land Title Survey Number Cross-Verification Mismatch',
          category: 'Document Mismatch',
          provision: 'TN Rule 3(1)(c) & Sec 4(2)(l)(A)',
          evidence: `Title deed OCR extracted S.No. ${900 + idx}/9Z vs Project Master ${project.surveyNumber}`,
          likelihood: l,
          impact: im,
          score,
          severity: classifyRisk(score),
          status: 'Action Assigned',
          assignedTo: project.promoterName,
          correctiveActionPlan: 'Upload certified FMB / Rectification Deed extract and trigger OCR reverification.',
          radarAngleDeg: (idx * 47 + 25) % 360,
          createdAt: '2026-11-26T09:30:00Z',
        });
      }
      if (hasMissingApprovalDoc) {
        const l = 4;
        const im = 5;
        const score = l * im;
        riskAlerts.push({
          id: `${id}-RSK-2`,
          projectId: id,
          title: 'Incomplete Statutory NOC Annexure in Sanctioned Plan Packet',
          category: 'Missing Document',
          provision: 'TN Rule 3(1)(g)',
          evidence: 'Missing Fire/Utility NOC signature page detected in Document Completeness Check',
          likelihood: l,
          impact: im,
          score,
          severity: classifyRisk(score),
          status: 'Open',
          assignedTo: project.promoterName,
          correctiveActionPlan: 'Upload complete multi-page NOC PDF with authority seal and re-verify.',
          radarAngleDeg: (idx * 73 + 115) % 360,
          createdAt: '2026-11-26T12:15:00Z',
        });
      }
      if (hasFinancialPending) {
        const l = 3;
        const im = 4;
        const score = l * im;
        riskAlerts.push({
          id: `${id}-RSK-3`,
          projectId: id,
          title: 'Separate Account Withdrawal vs Certified Expenditure Variance',
          category: 'Financial Risk',
          provision: 'Central Act Sec 4(2)(l)(D) & TN Rule 5',
          evidence: 'Cumulative withdrawals exceed certified cost-incurred benchmark pending CA sign-off',
          likelihood: l,
          impact: im,
          score,
          severity: classifyRisk(score),
          status: 'Open',
          assignedTo: project.promoterName,
          correctiveActionPlan: 'Submit updated CA & Engineer certificates reconciling expenditure vouchers.',
          radarAngleDeg: (idx * 109 + 210) % 360,
          createdAt: '2026-11-27T14:40:00Z',
        });
      }
    } else if (exemption.status === 'Requires Legal Review') {
      const l = 2;
      const im = 3;
      const score = l * im;
      riskAlerts.push({
        id: `${id}-RSK-4`,
        projectId: id,
        title: 'Phased Layout Exemption Threshold Requires Legal Review',
        category: 'Exemption Review',
        provision: 'Section 3(2)(a) Explanation',
        evidence: `Small parcel (${bp.landExtentSqm} sq.m) linked to phased development requires phase-aggregation proof`,
        likelihood: l,
        impact: im,
        score,
        severity: classifyRisk(score),
        status: 'Open',
        assignedTo: project.promoterName,
        correctiveActionPlan: 'Attach parent layout sanction confirming total contiguous area across phases.',
        radarAngleDeg: (idx * 53 + 290) % 360,
        createdAt: '2026-11-25T16:10:00Z',
      });
    }

    // Disclosures
    disclosures.push({
      id: `${id}-DSC-1`,
      projectId: id,
      quarter: 'Q3 2026 (Jul–Sep)',
      bookedUnits: Math.max(0, bp.totalUnits - availableUnits),
      totalUnits: bp.totalUnits,
      constructionPercent: project.actualProgressPercent,
      approvalModifications: 'No post-sanction structural deviations declared (DEMO)',
      section11Status: stage === 'Pre-registration' ? 'Pending' : 'Updated',
      rule17PublicationRef:
        exemption.status === 'Potentially Exempt'
          ? 'Not Applicable (Pending Sec 3(2)(a) Exemption Verification)'
          : `TN-PORTAL-DEMO/${id}/Q3-2026`,
      updatedAt: '2026-11-15',
    });
  });

  return {
    projects,
    documents,
    financialAccounts,
    financialTransactions,
    buyerPayments,
    complianceChecks,
    riskAlerts,
    disclosures,
  };
}
