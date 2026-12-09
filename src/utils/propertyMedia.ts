import { PropertyCategory } from '../../shared/types';

export const HERO_SKYLINE_IMAGE = '/src/assets/images/hero_chennai_regtech_skyline_1796829890306.jpg';

export const CATEGORY_IMAGES: Record<PropertyCategory, string> = {
  'Independent House': '/src/assets/images/prop_independent_house_1796829890423.jpg',
  Apartment: '/src/assets/images/prop_apartment_complex_1796829890298.jpg',
  Villa: '/src/assets/images/prop_luxury_villa_1796829891386.jpg',
  'Residential Plot': '/src/assets/images/prop_residential_plot_1796829890348.jpg',
  'Commercial Property': '/src/assets/images/prop_commercial_building_1796829891662.jpg',
};

export const CATEGORY_ALT_LABELS: Record<PropertyCategory, string> = {
  'Independent House': 'Modern Tamil Nadu independent residential house exterior',
  Apartment: 'Contemporary multi-floor residential apartment building facade',
  Villa: 'Gated community luxury residential villa with landscaped lawn',
  'Residential Plot': 'DTCP approved residential plotted layout with concrete internal roads',
  'Commercial Property': 'Modern glass and stone commercial office and retail complex',
};

export function getImageFocalClass(variant: number): string {
  const positions = [
    'object-center',
    'object-[35%_40%]',
    'object-[65%_45%]',
    'object-[50%_25%]',
    'object-[25%_60%]',
    'object-[75%_35%]',
  ];
  return positions[(variant - 1) % positions.length] || 'object-center';
}
