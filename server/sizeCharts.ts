import type { Product, SizeChart } from './types';

export const DEFAULT_SIZE_CHARTS: SizeChart[] = [
  {
    id: 'std-dresses-tops',
    categoryKey: 'dresses-tops',
    title: 'Dresses, Tops & Ethnic Wear Size Guide',
    note: 'General international reference guide (measurements in inches). Individual brands and silhouettes may vary slightly — admins can override per brand or product.',
    columns: ['Size', 'Bust (in)', 'Waist (in)', 'Hip (in)', 'Garment Length (in)'],
    rows: [
      { Size: 'XS', 'Bust (in)': '32', 'Waist (in)': '26', 'Hip (in)': '35', 'Garment Length (in)': '42' },
      { Size: 'S', 'Bust (in)': '34', 'Waist (in)': '28', 'Hip (in)': '37', 'Garment Length (in)': '43' },
      { Size: 'M', 'Bust (in)': '36', 'Waist (in)': '30', 'Hip (in)': '39', 'Garment Length (in)': '44' },
      { Size: 'L', 'Bust (in)': '38', 'Waist (in)': '32', 'Hip (in)': '41', 'Garment Length (in)': '45' },
      { Size: 'XL', 'Bust (in)': '40', 'Waist (in)': '34', 'Hip (in)': '43', 'Garment Length (in)': '46' },
      { Size: 'XXL', 'Bust (in)': '42', 'Waist (in)': '36', 'Hip (in)': '45', 'Garment Length (in)': '46' },
      { Size: '3XL', 'Bust (in)': '44', 'Waist (in)': '38', 'Hip (in)': '47', 'Garment Length (in)': '47' },
    ],
  },
  {
    id: 'std-jeans-trousers',
    categoryKey: 'jeans-trousers',
    title: 'Jeans, Trousers & Leggings Size Guide',
    note: 'General reference guide (measurements in inches). Measure around your natural waist and fullest hip line.',
    columns: ['Size', 'Waist (in)', 'Hip (in)', 'Inseam (in)'],
    rows: [
      { Size: '26 / XS', 'Waist (in)': '26', 'Hip (in)': '35', 'Inseam (in)': '28' },
      { Size: '28 / S', 'Waist (in)': '28', 'Hip (in)': '37', 'Inseam (in)': '29' },
      { Size: '30 / M', 'Waist (in)': '30', 'Hip (in)': '39', 'Inseam (in)': '29.5' },
      { Size: '32 / L', 'Waist (in)': '32', 'Hip (in)': '41', 'Inseam (in)': '30' },
      { Size: '34 / XL', 'Waist (in)': '34', 'Hip (in)': '43', 'Inseam (in)': '30' },
      { Size: '36 / XXL', 'Waist (in)': '36', 'Hip (in)': '45', 'Inseam (in)': '30.5' },
    ],
  },
  {
    id: 'std-footwear',
    categoryKey: 'footwear',
    title: 'Footwear Size Conversion Guide (EU / UK / US)',
    note: 'General women’s footwear conversion reference. Measure heel-to-toe length standing flat on paper for the most accurate fit.',
    columns: ['EU', 'UK / IND', 'US', 'Foot Length (cm)'],
    rows: [
      { EU: '35', 'UK / IND': '2.5', US: '4.5', 'Foot Length (cm)': '22.0' },
      { EU: '36', 'UK / IND': '3', US: '5.5', 'Foot Length (cm)': '22.8' },
      { EU: '37', 'UK / IND': '4', US: '6.5', 'Foot Length (cm)': '23.5' },
      { EU: '38', 'UK / IND': '5', US: '7.5', 'Foot Length (cm)': '24.2' },
      { EU: '39', 'UK / IND': '6', US: '8.5', 'Foot Length (cm)': '24.9' },
      { EU: '40', 'UK / IND': '7', US: '9.5', 'Foot Length (cm)': '25.6' },
      { EU: '41', 'UK / IND': '8', US: '10.5', 'Foot Length (cm)': '26.3' },
    ],
  },
  {
    id: 'std-rings',
    categoryKey: 'rings',
    title: 'Ring Size & Inner Diameter Guide',
    note: 'General reference chart. Measure the inner diameter of an existing well-fitting ring across the center.',
    columns: ['US Size', 'India Size', 'UK Size', 'Inner Diameter (mm)', 'Circumference (mm)'],
    rows: [
      { 'US Size': '5', 'India Size': '9', 'UK Size': 'J½', 'Inner Diameter (mm)': '15.7', 'Circumference (mm)': '49.3' },
      { 'US Size': '6', 'India Size': '12', 'UK Size': 'L½', 'Inner Diameter (mm)': '16.5', 'Circumference (mm)': '51.9' },
      { 'US Size': '7', 'India Size': '14', 'UK Size': 'N½', 'Inner Diameter (mm)': '17.3', 'Circumference (mm)': '54.4' },
      { 'US Size': '8', 'India Size': '17', 'UK Size': 'P½', 'Inner Diameter (mm)': '18.1', 'Circumference (mm)': '57.0' },
      { 'US Size': '9', 'India Size': '19', 'UK Size': 'R½', 'Inner Diameter (mm)': '18.9', 'Circumference (mm)': '59.5' },
    ],
  },
  {
    id: 'std-bracelets-bangles',
    categoryKey: 'bracelets-bangles',
    title: 'Bracelets & Bangles Wrist Size Guide',
    note: 'General reference guide. Wrap a soft tape measure snug around your wrist bone and add 1–1.5 cm for a comfortable fit.',
    columns: ['Fit', 'Bangle Size (IN)', 'Wrist Size (cm)', 'Inner Diameter (mm)'],
    rows: [
      { Fit: 'Small', 'Bangle Size (IN)': '2.2', 'Wrist Size (cm)': '14.5 – 15.5', 'Inner Diameter (mm)': '54.0' },
      { Fit: 'Medium', 'Bangle Size (IN)': '2.4', 'Wrist Size (cm)': '15.5 – 16.5', 'Inner Diameter (mm)': '57.2' },
      { Fit: 'Large', 'Bangle Size (IN)': '2.6', 'Wrist Size (cm)': '16.5 – 17.8', 'Inner Diameter (mm)': '60.3' },
      { Fit: 'X-Large', 'Bangle Size (IN)': '2.8', 'Wrist Size (cm)': '17.8 – 19.0', 'Inner Diameter (mm)': '63.5' },
    ],
  },
  {
    id: 'std-watches',
    categoryKey: 'watches',
    title: 'Watch Dial & Strap Size Guide',
    note: 'General reference proportions to help compare case width and strap fit on wrist.',
    columns: ['Profile', 'Dial Size (mm)', 'Strap Width (mm)', 'Recommended Wrist (cm)'],
    rows: [
      { Profile: 'Petite', 'Dial Size (mm)': '24 – 28 mm', 'Strap Width (mm)': '12 mm', 'Recommended Wrist (cm)': '13.5 – 16.5' },
      { Profile: 'Classic', 'Dial Size (mm)': '30 – 34 mm', 'Strap Width (mm)': '14 – 16 mm', 'Recommended Wrist (cm)': '14.5 – 18.0' },
      { Profile: 'Boyfriend / Statement', 'Dial Size (mm)': '36 – 38 mm', 'Strap Width (mm)': '18 mm', 'Recommended Wrist (cm)': '15.5 – 19.5' },
    ],
  },
  {
    id: 'std-sunglasses',
    categoryKey: 'sunglasses',
    title: 'Sunglasses Frame Dimensions Guide',
    note: 'Standard eyewear sizing expressed as Lens Width – Bridge Width – Temple Length (in mm).',
    columns: ['Frame Size', 'Lens Width (mm)', 'Bridge (mm)', 'Temple Length (mm)', 'Total Width (mm)'],
    rows: [
      { 'Frame Size': 'Small', 'Lens Width (mm)': '48 – 50', 'Bridge (mm)': '17 – 18', 'Temple Length (mm)': '135 – 140', 'Total Width (mm)': '128 – 132' },
      { 'Frame Size': 'Medium / Standard', 'Lens Width (mm)': '51 – 53', 'Bridge (mm)': '18 – 19', 'Temple Length (mm)': '140 – 145', 'Total Width (mm)': '133 – 138' },
      { 'Frame Size': 'Large / Wide', 'Lens Width (mm)': '54 – 57', 'Bridge (mm)': '19 – 20', 'Temple Length (mm)': '145', 'Total Width (mm)': '139 – 145' },
    ],
  },
  {
    id: 'std-belts',
    categoryKey: 'belts',
    title: 'Belt Waist & Length Guide',
    note: 'General reference guide. Choose the belt size matching where you wear the belt (natural waist or hip).',
    columns: ['Belt Size', 'Waist Fit (in)', 'Waist Fit (cm)', 'Length to Center Hole (cm)'],
    rows: [
      { 'Belt Size': 'XS', 'Waist Fit (in)': '26 – 28', 'Waist Fit (cm)': '66 – 71', 'Length to Center Hole (cm)': '75' },
      { 'Belt Size': 'S', 'Waist Fit (in)': '28 – 30', 'Waist Fit (cm)': '71 – 76', 'Length to Center Hole (cm)': '80' },
      { 'Belt Size': 'M', 'Waist Fit (in)': '30 – 32', 'Waist Fit (cm)': '76 – 81', 'Length to Center Hole (cm)': '85' },
      { 'Belt Size': 'L', 'Waist Fit (in)': '32 – 34', 'Waist Fit (cm)': '81 – 86', 'Length to Center Hole (cm)': '90' },
      { 'Belt Size': 'XL', 'Waist Fit (in)': '34 – 36', 'Waist Fit (cm)': '86 – 91', 'Length to Center Hole (cm)': '95' },
    ],
  },
  {
    id: 'std-hats',
    categoryKey: 'hats',
    title: 'Hats & Caps Head Circumference Guide',
    note: 'Measure around the widest part of your head, roughly 1 inch above your eyebrows and ears.',
    columns: ['Size', 'Circumference (cm)', 'Circumference (in)'],
    rows: [
      { Size: 'S / M', 'Circumference (cm)': '54 – 56 cm', 'Circumference (in)': '21.2 – 22.0 in' },
      { Size: 'M / L', 'Circumference (cm)': '57 – 59 cm', 'Circumference (in)': '22.4 – 23.2 in' },
      { Size: 'L / XL', 'Circumference (cm)': '60 – 61 cm', 'Circumference (in)': '23.6 – 24.0 in' },
      { Size: 'Adjustable', 'Circumference (cm)': '54 – 60 cm', 'Circumference (in)': '21.2 – 23.6 in' },
    ],
  },
];

export function resolveSizeChartForProduct(
  product: Product,
  brandSlug: string | undefined,
  dbCharts: SizeChart[] | undefined,
): SizeChart | undefined {
  if (product.customSizeChart) return product.customSizeChart;
  const key = product.sizeChartKey;
  if (!key) return undefined;
  const pool = [...(dbCharts || []), ...DEFAULT_SIZE_CHARTS];
  if (brandSlug) {
    const brandSpecific = pool.find((c) => c.categoryKey === key && c.brandSlug === brandSlug);
    if (brandSpecific) return brandSpecific;
  }
  const prodSpecific = pool.find((c) => c.productId === product.id);
  if (prodSpecific) return prodSpecific;
  return pool.find((c) => c.categoryKey === key && !c.brandSlug && !c.productId);
}
