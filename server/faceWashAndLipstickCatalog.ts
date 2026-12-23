import type { Brand, LipstickShade, Product } from './types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function makeImageSearchUrl(brand: string, name: string): string {
  const q = encodeURIComponent(`${brand} ${name} official product image packaging`);
  return `https://www.google.com/search?tbm=isch&q=${q}`;
}

interface FaceWashEntry {
  brand: string;
  origin: string;
  name: string;
  price: number;
  originalPrice: number;
  ingredients: string;
  skinTypes: string[];
  concerns: string[];
  imageUrl?: string;
}

/**
 * 20 brands + variants transcribed from HerSpace_20_Brands_Face_Wash_Image_Catalogue_ad318551.pdf
 * plus additional popular Indian-origin face wash brands (>= 20 Indian-branded face washes).
 */
const FACE_WASH_ENTRIES: FaceWashEntry[] = [
  // 1. Cetaphil (core cleansers only)
  { brand: 'Cetaphil', origin: 'Dermatological / Global', name: 'Gentle Skin Cleanser', price: 399, originalPrice: 430, ingredients: 'Niacinamide, Panthenol (Pro-Vitamin B5), Glycerin', skinTypes: ['sensitive', 'dry', 'normal'], concerns: ['sensitivity', 'barrier'], imageUrl: '/assets/aistudio/eff66731f39f359731f05d324e9b73dc_5f0abce9.jpg' },
  { brand: 'Cetaphil', origin: 'Dermatological / Global', name: 'Oily Skin Cleanser', price: 545, originalPrice: 599, ingredients: 'Niacinamide, Panthenol, Glycerin, Low-Foam Surfactants', skinTypes: ['oily', 'combination', 'acne-prone'], concerns: ['oil-control', 'pores'], imageUrl: '/assets/aistudio/3e0f687f7a8f5b5be95acd6f27add509_e27614da.jpg' },

  // 2. CeraVe (PDF p.1)
  { brand: 'CeraVe', origin: 'Dermatological / USA', name: 'Foaming Facial Cleanser', price: 1090, originalPrice: 1250, ingredients: 'Ceramides 1/3/6-II, Niacinamide, Hyaluronic Acid', skinTypes: ['oily', 'normal', 'combination'], concerns: ['oil-control', 'barrier'], imageUrl: '/assets/aistudio/8f62077a50a9aa5ef678a7a40a1f28ab_6524dc9f.jpg' },
  { brand: 'CeraVe', origin: 'Dermatological / USA', name: 'Hydrating Facial Cleanser', price: 1090, originalPrice: 1250, ingredients: 'Ceramides 1/3/6-II, Hyaluronic Acid, MVE Technology', skinTypes: ['dry', 'normal', 'sensitive'], concerns: ['dryness', 'barrier'] },
  { brand: 'CeraVe', origin: 'Dermatological / USA', name: 'SA Smoothing Cleanser', price: 1249, originalPrice: 1390, ingredients: 'Salicylic Acid 0.5%, Ceramides NP/AP/EOP, Niacinamide', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['pores', 'texture', 'blackheads'] },
  { brand: 'CeraVe', origin: 'Dermatological / USA', name: 'Blemish Control Cleanser', price: 1299, originalPrice: 1450, ingredients: '2% Salicylic Acid, Hectorite Clay, Niacinamide, Ceramides', skinTypes: ['acne-prone', 'oily'], concerns: ['acne', 'blemishes'] },
  { brand: 'CeraVe', origin: 'Dermatological / USA', name: 'Brightening Vitamin C Cleanser', price: 1299, originalPrice: 1450, ingredients: 'Vitamin C, Ceramides, Hyaluronic Acid', skinTypes: ['normal', 'combination', 'dry'], concerns: ['dullness', 'dark-spots'] },

  // 3. Neutrogena (PDF p.1)
  { brand: 'Neutrogena', origin: 'USA', name: 'Deep Clean Facial Cleanser', price: 475, originalPrice: 520, ingredients: 'Glycerin, Beta Hydroxy Acid, Gentle Surfactants', skinTypes: ['all', 'oily', 'combination', 'normal'], concerns: ['oil-control', 'deep-clean'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Deep Clean Foaming Cleanser', price: 380, originalPrice: 420, ingredients: 'Glycerin, Beeswax, Lauric Acid', skinTypes: ['oily', 'combination'], concerns: ['oil-control', 'deep-clean'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Oil-Free Acne Wash', price: 625, originalPrice: 699, ingredients: 'Salicylic Acid 2%, Chamomile, Aloe Barbadensis', skinTypes: ['acne-prone', 'oily'], concerns: ['acne', 'breakouts'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Hydro Boost Water Gel Cleanser', price: 649, originalPrice: 720, ingredients: 'Hyaluronic Acid, Glycerin, Barrier Care Surfactants', skinTypes: ['dry', 'combination', 'sensitive'], concerns: ['dehydration'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Ultra Gentle Daily Cleanser', price: 680, originalPrice: 750, ingredients: 'Polyglycerin, Panthenol, Soap-Free Formula', skinTypes: ['sensitive', 'dry', 'acne-prone'], concerns: ['sensitivity'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Fresh Foaming Cleanser', price: 590, originalPrice: 650, ingredients: 'Glycerin, Non-Comedogenic Makeup Remover Surfactants', skinTypes: ['normal', 'combination'], concerns: ['makeup-removal'] },
  { brand: 'Neutrogena', origin: 'USA', name: 'Oil-Free Facial Cleanser', price: 499, originalPrice: 560, ingredients: 'Salicylic Acid, Mild Oil-Dissolving Agents', skinTypes: ['oily', 'combination'], concerns: ['oil-control'] },

  // 4. Simple (PDF p.1-2)
  { brand: 'Simple', origin: 'UK', name: 'Kind to Skin Refreshing Facial Wash', price: 349, originalPrice: 385, ingredients: 'Pro-Vitamin B5, Vitamin E, Triple Purified Water', skinTypes: ['sensitive', 'all', 'normal'], concerns: ['sensitivity'], imageUrl: '/assets/aistudio/4c184999bdac88aa2b72cddc30f9291e_0bc458b8.jpg' },
  { brand: 'Simple', origin: 'UK', name: 'Moisturising Facial Wash', price: 365, originalPrice: 410, ingredients: 'Bisabolol, Pro-Vitamin B5, Vitamin E', skinTypes: ['dry', 'sensitive'], concerns: ['dryness'] },
  { brand: 'Simple', origin: 'UK', name: 'Water Boost Micellar Facial Wash', price: 385, originalPrice: 425, ingredients: 'Plant Extract Pentavitin, Minerals, Pro-Vitamin B5', skinTypes: ['dry', 'combination', 'sensitive'], concerns: ['dehydration'] },
  { brand: 'Simple', origin: 'UK', name: 'Purifying Gel Face Wash', price: 375, originalPrice: 415, ingredients: 'Witch Hazel, Thyme Extract, Zinc PCA, Niacinamide', skinTypes: ['oily', 'acne-prone'], concerns: ['oil-control', 'blemishes'] },
  { brand: 'Simple', origin: 'UK', name: 'Daily Skin Detox Clear Pore Facial Wash', price: 399, originalPrice: 440, ingredients: 'Thyme, Zinc, Witch Hazel, Vitamin B3', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['pores', 'oil-control'] },

  // 5. Minimalist (Indian) (PDF p.2)
  { brand: 'Minimalist', origin: 'India', name: '2% Salicylic Acid + LHA Cleanser', price: 299, originalPrice: 319, ingredients: '2% Salicylic Acid (BHA), Capryloyl Salicylic Acid (LHA), Zinc PCA', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['acne', 'blackheads', 'pores'] },
  { brand: 'Minimalist', origin: 'India', name: 'Oat Extract Gentle Cleanser', price: 299, originalPrice: 319, ingredients: '6% Oat Extract, Hyaluronic Acid, Vitamin B5, Bisabolol', skinTypes: ['sensitive', 'dry', 'normal'], concerns: ['sensitivity', 'barrier'] },
  { brand: 'Minimalist', origin: 'India', name: 'Aquaporin Booster 5% Cleanser', price: 299, originalPrice: 319, ingredients: '5% Aquaporin Booster (Glyceryl Glucoside), Betaine, Oat Amino Acids', skinTypes: ['dry', 'normal', 'sensitive'], concerns: ['dehydration', 'dryness'] },
  { brand: 'Minimalist', origin: 'India', name: 'Vitamin B5 10% Moisturising Cleanser', price: 349, originalPrice: 379, ingredients: '10% Panthenol (Vitamin B5), Hyaluronic Acid, Colloidal Oat', skinTypes: ['dry', 'sensitive', 'combination'], concerns: ['barrier', 'dryness'] },

  // 6. The Derma Co (Indian) (PDF p.2)
  { brand: 'The Derma Co', origin: 'India', name: '1% Salicylic Acid Gel Face Wash', price: 299, originalPrice: 349, ingredients: '1% Salicylic Acid, Witch Hazel, Willow Bark', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'pores'] },
  { brand: 'The Derma Co', origin: 'India', name: '2% Salicylic Acid Face Wash', price: 349, originalPrice: 399, ingredients: '2% Salicylic Acid, Niacinamide, Zinc PCA', skinTypes: ['oily', 'acne-prone'], concerns: ['active-acne', 'oil-control'] },
  { brand: 'The Derma Co', origin: 'India', name: '1% Kojic Acid Face Wash', price: 329, originalPrice: 379, ingredients: '1% Kojic Acid, Alpha Arbutin, Niacinamide', skinTypes: ['normal', 'combination', 'oily'], concerns: ['pigmentation', 'dark-spots'] },
  { brand: 'The Derma Co', origin: 'India', name: '2% Vitamin C Gel Face Wash', price: 299, originalPrice: 349, ingredients: '2% Vitamin C, Aloe Vera, Niacinamide', skinTypes: ['normal', 'combination', 'dry'], concerns: ['dullness', 'glow'] },
  { brand: 'The Derma Co', origin: 'India', name: '4% Niacinamide Creamy Face Wash', price: 349, originalPrice: 399, ingredients: '4% Niacinamide, Ceramide Complex, Oat Lipid', skinTypes: ['sensitive', 'dry', 'combination'], concerns: ['barrier', 'blemishes'] },
  { brand: 'The Derma Co', origin: 'India', name: '1% Hyaluronic Sunscreen Face Wash', price: 329, originalPrice: 369, ingredients: '1% Hyaluronic Acid, Vitamin E, Gentle Surfactants', skinTypes: ['all', 'dry', 'normal'], concerns: ['dehydration', 'sunscreen-removal'] },

  // 7. Plum (Indian) (PDF p.2)
  { brand: 'Plum', origin: 'India', name: 'Green Tea Pore Cleansing Face Wash', price: 345, originalPrice: 390, ingredients: 'Organic Green Tea Extracts, Glycolic Acid, Cellulose Beads', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['acne', 'pores'] },
  { brand: 'Plum', origin: 'India', name: '1% Encapsulated Salicylic Acid Face Wash', price: 325, originalPrice: 365, ingredients: '1% Encapsulated Salicylic Acid, Green Tea, Oat Extracts', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'oil-control'] },
  { brand: 'Plum', origin: 'India', name: 'Vitamin C Face Wash', price: 275, originalPrice: 310, ingredients: 'Ethyl Ascorbic Acid, Kakadu Plum, Mandarin Extract', skinTypes: ['normal', 'combination', 'dry'], concerns: ['dullness', 'glow'] },
  { brand: 'Plum', origin: 'India', name: 'Rice Water & 3% Niacinamide Face Wash', price: 299, originalPrice: 340, ingredients: 'Fermented Rice Water, 3% Niacinamide, Amino Acids', skinTypes: ['all', 'combination', 'normal'], concerns: ['glass-skin', 'blemishes'] },
  { brand: 'Plum', origin: 'India', name: 'Rice Water & 2% Niacinamide Simply Bright Face Wash', price: 279, originalPrice: 325, ingredients: 'Fermented Rice Water, 2% Niacinamide, Amino Acids', skinTypes: ['all', 'combination', 'normal'], concerns: ['brightening', 'glass-skin', 'blemishes'], imageUrl: '/assets/aistudio/videoframe_5979_054acbb2.png' },
  { brand: 'Plum', origin: 'India', name: 'Bulgarian Rose Water Face Wash', price: 285, originalPrice: 325, ingredients: 'Bulgarian Rose Water, Hyaluronic Acid, Rosehip Extract', skinTypes: ['dry', 'sensitive', 'normal'], concerns: ['hydration', 'soothing'] },
  { brand: 'Plum', origin: 'India', name: 'E-Luminence Simply Supple Cleansing Creme', price: 360, originalPrice: 395, ingredients: 'Vitamin E, Calendula Flower, Kokum Butter', skinTypes: ['dry', 'sensitive'], concerns: ['dryness'] },

  // 8. Dot & Key (Indian) (PDF p.2)
  { brand: 'Dot & Key', origin: 'India', name: 'Barrier Repair Hydrating Gentle Face Wash', price: 249, originalPrice: 295, ingredients: '5 Essential Ceramides, Hyaluronic Acid, Probiotics', skinTypes: ['dry', 'sensitive', 'normal'], concerns: ['barrier', 'dryness'] },
  { brand: 'Dot & Key', origin: 'India', name: 'Watermelon SuperGlow Gel Face Wash', price: 249, originalPrice: 295, ingredients: 'Watermelon Extract, Vitamin C, Cucumber', skinTypes: ['oily', 'combination', 'normal'], concerns: ['dullness', 'glow'] },
  { brand: 'Dot & Key', origin: 'India', name: 'Cica Calming Blemish Clearing Face Wash', price: 265, originalPrice: 310, ingredients: 'Centella Asiatica (Cica), 2% Salicylic Acid, Green Tea', skinTypes: ['oily', 'acne-prone', 'sensitive'], concerns: ['acne', 'redness'] },
  { brand: 'Dot & Key', origin: 'India', name: 'Blueberry Hydrate Barrier Repair Face Wash', price: 249, originalPrice: 295, ingredients: 'Blueberry Extract, 5 Ceramides, Panthenol', skinTypes: ['dry', 'normal', 'combination'], concerns: ['dehydration', 'barrier'] },
  { brand: 'Dot & Key', origin: 'India', name: 'Vitamin C + E Super Bright Face Wash', price: 259, originalPrice: 299, ingredients: 'Sicilian Blood Orange, Vitamin C, Vitamin E', skinTypes: ['all', 'normal', 'combination'], concerns: ['dullness', 'tan-removal'] },

  // 9. Mamaearth (Indian) (PDF p.3)
  { brand: 'Mamaearth', origin: 'India', name: 'Ubtan Face Wash', price: 259, originalPrice: 299, ingredients: 'Turmeric, Saffron, Walnut Beads, Carrot Seed Oil', skinTypes: ['all', 'normal', 'combination'], concerns: ['tan-removal', 'glow'] },
  { brand: 'Mamaearth', origin: 'India', name: 'Tea Tree Face Wash', price: 259, originalPrice: 299, ingredients: 'Tea Tree Oil, Neem Extract, Aloe Vera', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'pimples'] },
  { brand: 'Mamaearth', origin: 'India', name: 'Vitamin C Face Wash', price: 259, originalPrice: 299, ingredients: 'Vitamin C, Turmeric, Aloe Vera', skinTypes: ['all', 'normal'], concerns: ['dullness', 'glow'] },
  { brand: 'Mamaearth', origin: 'India', name: 'Rice Face Wash', price: 259, originalPrice: 299, ingredients: 'Rice Water, Niacinamide, Vitamin E', skinTypes: ['normal', 'combination', 'dry'], concerns: ['glass-skin', 'hydration'] },
  { brand: 'Mamaearth', origin: 'India', name: 'Charcoal Face Wash', price: 259, originalPrice: 299, ingredients: 'Activated Charcoal, Coffee, Clay', skinTypes: ['oily', 'combination'], concerns: ['pollution', 'oil-control'] },
  { brand: 'Mamaearth', origin: 'India', name: 'Aloe Vera Face Wash', price: 259, originalPrice: 299, ingredients: 'Pure Aloe Vera, Ashwagandha, Glycerin', skinTypes: ['sensitive', 'dry', 'normal'], concerns: ['soothing', 'hydration'] },
  { brand: 'Mamaearth', origin: 'India', name: 'CoCo Face Wash', price: 269, originalPrice: 299, ingredients: 'Coffee, Cocoa Extract, Niacinamide', skinTypes: ['all', 'combination'], concerns: ['puffiness', 'dullness'] },

  // 10. Foxtale (Indian) (PDF p.3)
  { brand: 'Foxtale', origin: 'India', name: 'Let It Glow Super Glow Face Wash', price: 349, originalPrice: 399, ingredients: 'Vitamin C, Papaya Enzyme, Niacinamide, Panthenol', skinTypes: ['all', 'dull', 'combination', 'normal'], concerns: ['glow', 'tan-removal', 'brightening'] },
  { brand: 'Foxtale', origin: 'India', name: 'Acne Control Face Wash', price: 299, originalPrice: 349, ingredients: 'Salicylic Acid, Niacinamide, Hyaluronic Acid', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'pores'] },
  { brand: 'Foxtale', origin: 'India', name: 'Hydrating Face Wash', price: 299, originalPrice: 349, ingredients: 'Hyaluronic Acid, Ceramides, Vitamin B5', skinTypes: ['dry', 'sensitive'], concerns: ['dryness', 'barrier'] },
  { brand: 'Foxtale', origin: 'India', name: 'Brightening Face Wash', price: 325, originalPrice: 365, ingredients: 'Papaya Enzyme, Niacinamide, Vitamin C', skinTypes: ['normal', 'combination'], concerns: ['dullness', 'glow'] },
  { brand: 'Foxtale', origin: 'India', name: 'Exfoliating Face Wash', price: 325, originalPrice: 375, ingredients: '2% Salicylic Acid, Glycolic Acid, Aloe', skinTypes: ['oily', 'combination'], concerns: ['texture', 'blackheads'] },

  // 11. Aqualogica (Indian) (PDF p.3)
  { brand: 'Aqualogica', origin: 'India', name: 'Radiance+ Mousse Face Wash', price: 249, originalPrice: 299, ingredients: 'Watermelon, Niacinamide, Hyaluronic Acid', skinTypes: ['normal', 'combination', 'oily'], concerns: ['glow', 'dullness'] },
  { brand: 'Aqualogica', origin: 'India', name: 'Hydrate+ Gel Face Wash', price: 249, originalPrice: 299, ingredients: 'Coconut Water, Hyaluronic Acid, Glycerin', skinTypes: ['dry', 'normal', 'sensitive'], concerns: ['dehydration'] },
  { brand: 'Aqualogica', origin: 'India', name: 'Clear+ Gel Face Wash', price: 249, originalPrice: 299, ingredients: 'Green Tea, 1% Salicylic Acid, Hyaluronic Acid', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'pores'] },
  { brand: 'Aqualogica', origin: 'India', name: 'Glow+ Dewy Gel Face Wash', price: 249, originalPrice: 299, ingredients: 'Papaya, Vitamin C, Hyaluronic Acid', skinTypes: ['all', 'normal'], concerns: ['glow', 'brightening'] },
  { brand: 'Aqualogica', origin: 'India', name: 'Glow+ Smoothie Face Wash', price: 259, originalPrice: 299, ingredients: 'Papaya Extract, Vitamin C, Unique Water Lock Technology', skinTypes: ['all', 'normal', 'dry'], concerns: ['glow', 'brightening', 'hydration'], imageUrl: '/assets/aistudio/0e90b5cff596709200097caff5168383_e73f30a8.jpg' },
  { brand: 'Aqualogica', origin: 'India', name: 'Detan+ Face Wash', price: 259, originalPrice: 299, ingredients: 'Cherry Tomato, Glycolic Acid, Hyaluronic Acid', skinTypes: ['all', 'combination'], concerns: ['tan-removal', 'brightening'] },

  // 12. Garnier (PDF p.3)
  { brand: 'Garnier', origin: 'France / India', name: 'Bright Complete Vitamin C Face Wash', price: 225, originalPrice: 265, ingredients: 'Yuzu Lemon Extract, Vitamin C, Gentle Cleansing Gel', skinTypes: ['normal', 'oily', 'combination'], concerns: ['dullness', 'dark-spots'], imageUrl: '/assets/aistudio/6213086506dffc4e997cbde60b99c27e_99141f7e.jpg' },
  { brand: 'Garnier', origin: 'France / India', name: 'Bright Complete Anti-Acne Face Wash', price: 235, originalPrice: 275, ingredients: 'Salicylic Acid, Vitamin C, Eucalyptus', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'marks'] },
  { brand: 'Garnier', origin: 'France / India', name: 'Pure Active Charcoal Face Wash', price: 249, originalPrice: 289, ingredients: 'Black Charcoal, Salicylic Acid, Blueberry Extract', skinTypes: ['oily', 'acne-prone'], concerns: ['blackheads', 'pollution'] },
  { brand: 'Garnier', origin: 'France / India', name: 'Micellar Foaming Face Wash', price: 275, originalPrice: 315, ingredients: 'Micellar Water Molecules, Grape Water, Glycerin', skinTypes: ['sensitive', 'dry', 'normal'], concerns: ['makeup-removal'] },

  // 13. L'Oréal Paris (PDF p.3-4)
  { brand: 'L\'Oréal Paris', origin: 'France / India', name: 'Revitalift Hyaluronic Acid Hydrating Gel Cleanser', price: 399, originalPrice: 449, ingredients: 'Micro-Hyaluronic Acid, Glycerin, Soap-Free Base', skinTypes: ['dry', 'normal', 'combination'], concerns: ['dehydration', 'plump-skin'] },
  { brand: 'L\'Oréal Paris', origin: 'France / India', name: 'Revitalift Bright Reveal Cleanser', price: 425, originalPrice: 499, ingredients: 'Glycolic Acid, Pro-Retinol, Pearly Scrub Beads', skinTypes: ['normal', 'combination'], concerns: ['dullness', 'texture'] },
  { brand: 'L\'Oréal Paris', origin: 'France / India', name: 'Glycolic Bright Daily Foaming Face Wash', price: 375, originalPrice: 429, ingredients: 'Glycolic Acid 1%, Melasyl, Glycerin', skinTypes: ['all', 'normal', 'oily'], concerns: ['dark-spots', 'glow'] },

  // 14. Himalaya (Indian) (PDF p.4)
  { brand: 'Himalaya', origin: 'India', name: 'Purifying Neem Face Wash', price: 195, originalPrice: 220, ingredients: 'Neem Leaf Extract, Turmeric Rhizome, Soap-Free Herbal Gel', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['pimples', 'acne'], imageUrl: '/assets/aistudio/0ef7d955d9ff85644dca88567f6b401f_cfd17520.jpg' },
  { brand: 'Himalaya', origin: 'India', name: 'Moisturizing Aloe Vera Face Wash', price: 195, originalPrice: 220, ingredients: 'Aloe Vera, Cucumber, Vitamin E', skinTypes: ['dry', 'sensitive', 'normal'], concerns: ['dryness', 'soothing'] },
  { brand: 'Himalaya', origin: 'India', name: 'Clear Complexion Whitening Face Wash', price: 210, originalPrice: 240, ingredients: 'Saffron, Licorice, Pomegranate, White Dammer', skinTypes: ['all', 'normal'], concerns: ['brightening', 'uneven-tone'] },
  { brand: 'Himalaya', origin: 'India', name: 'Gentle Hydrating Face Wash', price: 195, originalPrice: 220, ingredients: 'Aloe Vera, Cucumber, Avocado Butter', skinTypes: ['dry', 'sensitive'], concerns: ['hydration'] },
  { brand: 'Himalaya', origin: 'India', name: 'Oil Clear Lemon Face Wash', price: 199, originalPrice: 225, ingredients: 'Lemon Peel Extract, Natural Honey', skinTypes: ['oily', 'combination'], concerns: ['oil-control'] },
  { brand: 'Himalaya', origin: 'India', name: 'Tan Removal Orange Face Wash', price: 215, originalPrice: 245, ingredients: 'Orange Peel, Honey, Papain Enzyme', skinTypes: ['all', 'normal'], concerns: ['tan-removal'] },

  // 15. Clean & Clear (PDF p.4)
  { brand: 'Clean & Clear', origin: 'Global / India', name: 'Foaming Face Wash', price: 199, originalPrice: 225, ingredients: 'Glycerin, Mild Oil-Control Surfactants', skinTypes: ['oily', 'combination'], concerns: ['oil-control', 'pimples'] },
  { brand: 'Clean & Clear', origin: 'Global / India', name: 'Morning Energy Face Wash', price: 210, originalPrice: 240, ingredients: 'Menthol, Soft Bursting Beads, Citrus', skinTypes: ['normal', 'oily'], concerns: ['dullness', 'freshness'] },
  { brand: 'Clean & Clear', origin: 'Global / India', name: 'Morning Energy Lemon Face Wash', price: 210, originalPrice: 240, ingredients: 'Lemon Extract, Bursting Beads, Vitamin C', skinTypes: ['oily', 'combination'], concerns: ['oil-control', 'freshness'] },
  { brand: 'Clean & Clear', origin: 'Global / India', name: 'Morning Energy Berry Face Wash', price: 215, originalPrice: 245, ingredients: 'Raspberry & Strawberry Extracts, Jojoba Beads', skinTypes: ['normal', 'combination'], concerns: ['glow', 'dullness'] },
  { brand: 'Clean & Clear', origin: 'Global / India', name: 'Deep Action Cream Cleanser', price: 230, originalPrice: 260, ingredients: 'Menthol, Rice Extract, Oil-Dissolving Cream', skinTypes: ['oily', 'combination'], concerns: ['pores', 'deep-clean'] },

  // 16. Biotique (Indian) (PDF p.4)
  { brand: 'Biotique', origin: 'India', name: 'Honey Gel Refreshing Foaming Face Wash', price: 199, originalPrice: 240, ingredients: 'Raw Himalayan Honey, Arjun Bark, Euphorbia, Turmeric', skinTypes: ['all', 'normal', 'dry'], concerns: ['hydration', 'glow'] },
  { brand: 'Biotique', origin: 'India', name: 'Bio Papaya Revitalizing Tan Removal Face Wash', price: 215, originalPrice: 260, ingredients: 'Papaya Juice, Walnut Shell, Neem Bark', skinTypes: ['all', 'combination'], concerns: ['tan-removal', 'brightening'] },
  { brand: 'Biotique', origin: 'India', name: 'Bio Neem Purifying Face Wash', price: 199, originalPrice: 235, ingredients: 'Neem Bark, Ashwagandha, Kulanjan, Ritha', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'blemishes'] },
  { brand: 'Biotique', origin: 'India', name: 'Bio White Advanced Fairness Face Wash', price: 225, originalPrice: 270, ingredients: 'Pineapple Juice, Tomato Extract, Licorice', skinTypes: ['normal', 'combination'], concerns: ['dullness', 'brightening'] },
  { brand: 'Biotique', origin: 'India', name: 'Bio Basil & Parsley Revitalizing Face Wash', price: 210, originalPrice: 250, ingredients: 'Basil Leaf, Parsley, Neem, Soapnut', skinTypes: ['oily', 'sensitive'], concerns: ['pores', 'soothing'] },

  // 17. Bioderma (PDF p.4)
  { brand: 'Bioderma', origin: 'France / Dermatological', name: 'Sensibio Gel Moussant Soothing Cleanser', price: 799, originalPrice: 890, ingredients: 'Coco-Glucoside, DAF Patent Complex, Glycerin', skinTypes: ['sensitive', 'dry', 'normal'], concerns: ['sensitivity', 'redness'] },
  { brand: 'Bioderma', origin: 'France / Dermatological', name: 'Sébium Gel Moussant', price: 799, originalPrice: 890, ingredients: 'Zinc Sulfate, Copper Sulfate, Fluidactiv Complex', skinTypes: ['oily', 'acne-prone', 'combination'], concerns: ['oil-control', 'acne'], imageUrl: '/assets/aistudio/9e389a0deebdf0286f330ae1c692f921_18e8b8ec.jpg' },
  { brand: 'Bioderma', origin: 'France / Dermatological', name: 'Sébium Gel Moussant Actif', price: 949, originalPrice: 1050, ingredients: '1.8% Salicylic Acid, 1% Glycolic Acid, Zinc Gluconate', skinTypes: ['acne-prone', 'oily'], concerns: ['pores', 'blemishes'] },
  { brand: 'Bioderma', origin: 'France / Dermatological', name: 'Hydrabio Gel Moussant', price: 890, originalPrice: 990, ingredients: 'Aquagenium Patent, Apple Seed Extract, Niacinamide', skinTypes: ['dry', 'sensitive'], concerns: ['dehydration'] },
  { brand: 'Bioderma', origin: 'France / Dermatological', name: 'Atoderm Intensive Gel Moussant', price: 849, originalPrice: 949, ingredients: 'Vitamin PP (Niacinamide), Copper Sulfate, Glycerin', skinTypes: ['dry', 'sensitive'], concerns: ['eczema-prone', 'barrier'] },

  // 18. La Roche-Posay (PDF p.4-5)
  { brand: 'La Roche-Posay', origin: 'France / Dermatological', name: 'Effaclar Purifying Foaming Gel', price: 1450, originalPrice: 1650, ingredients: 'Zinc PCA, La Roche-Posay Thermal Spring Water, pH 5.5', skinTypes: ['oily', 'acne-prone', 'sensitive'], concerns: ['acne', 'oil-control'] },
  { brand: 'La Roche-Posay', origin: 'France / Dermatological', name: 'Effaclar Micro-Peeling Purifying Gel', price: 1690, originalPrice: 1890, ingredients: '2% Salicylic Acid, LHA, Zinc, Menthol', skinTypes: ['oily', 'acne-prone'], concerns: ['severe-acne', 'marks'] },
  { brand: 'La Roche-Posay', origin: 'France / Dermatological', name: 'Toleriane Hydrating Gentle Cleanser', price: 1550, originalPrice: 1750, ingredients: 'Ceramide-3, Niacinamide, Thermal Spring Water', skinTypes: ['normal', 'dry', 'sensitive'], concerns: ['sensitivity', 'barrier'] },
  { brand: 'La Roche-Posay', origin: 'France / Dermatological', name: 'Toleriane Purifying Foaming Cleanser', price: 1550, originalPrice: 1750, ingredients: 'Niacinamide, Ceramide-3, Prebiotic Thermal Water', skinTypes: ['normal', 'oily', 'sensitive'], concerns: ['oil-control', 'sensitivity'] },
  { brand: 'La Roche-Posay', origin: 'France / Dermatological', name: 'Lipikar Syndet AP+ Cream Wash', price: 1650, originalPrice: 1850, ingredients: 'Shea Butter, Niacinamide, Aqua Posae Filiformis', skinTypes: ['dry', 'sensitive'], concerns: ['extreme-dryness', 'barrier'] },

  // 19. COSRX (PDF p.5)
  { brand: 'COSRX', origin: 'South Korea', name: 'Low pH Good Morning Gel Cleanser', price: 790, originalPrice: 890, ingredients: 'Tea Tree Leaf Oil, Betaine Salicylate (BHA), Styrax Japonicus', skinTypes: ['all', 'oily', 'combination', 'sensitive'], concerns: ['morning-cleanse', 'pores'] },
  { brand: 'COSRX', origin: 'South Korea', name: 'Salicylic Acid Daily Gentle Cleanser', price: 790, originalPrice: 890, ingredients: '0.5% Salicylic Acid, Willow Bark Water, Tea Tree Oil', skinTypes: ['oily', 'acne-prone'], concerns: ['acne', 'blackheads'] },
  { brand: 'COSRX', origin: 'South Korea', name: 'AC Collection Calming Foam Cleanser', price: 890, originalPrice: 990, ingredients: 'CentellAC-Rx Complex, Salicylic Acid, Asiaticoside', skinTypes: ['acne-prone', 'sensitive'], concerns: ['acne', 'inflammation'] },
  { brand: 'COSRX', origin: 'South Korea', name: 'Pure Fit Cica Cleanser', price: 890, originalPrice: 990, ingredients: '7-Cica Complex (Centella), Pinus Pinaster Bark', skinTypes: ['sensitive', 'acne-prone', 'combination'], concerns: ['redness', 'soothing'] },
  { brand: 'COSRX', origin: 'South Korea', name: 'Advanced Snail Mucin Gel Cleanser', price: 1090, originalPrice: 1250, ingredients: '10,000 ppm Snail Secretion Filtrate, Amino Acids', skinTypes: ['dry', 'normal', 'combination'], concerns: ['hydration', 'barrier'] },

  // 20. The Face Shop (PDF p.5)
  { brand: 'The Face Shop', origin: 'South Korea', name: 'Rice Water Bright Foaming Cleanser', price: 699, originalPrice: 790, ingredients: 'Rice Extract, Soapwort, Vitamin A/B/E', skinTypes: ['normal', 'combination', 'oily'], concerns: ['brightening', 'glass-skin'] },
  { brand: 'The Face Shop', origin: 'South Korea', name: 'Rice Water Bright Light Cleansing Foam', price: 749, originalPrice: 840, ingredients: 'Rice Bran Oil, Moringa Oil, Jojoba Esters', skinTypes: ['oily', 'combination'], concerns: ['makeup-removal', 'pores'] },
  { brand: 'The Face Shop', origin: 'South Korea', name: 'Jeju Volcanic Lava Pore Cleansing Foam', price: 790, originalPrice: 890, ingredients: 'Jeju Volcanic Ash, Bamboo, Akebia Extracts', skinTypes: ['oily', 'acne-prone'], concerns: ['blackheads', 'sebum'] },
  { brand: 'The Face Shop', origin: 'South Korea', name: 'Tea Tree Biome Blemish Cica Foam Cleanser', price: 849, originalPrice: 950, ingredients: 'Tea Tree Oil, Cica Micro-Biome, Gentle BHA', skinTypes: ['acne-prone', 'sensitive'], concerns: ['blemishes', 'calming'] },
  { brand: 'The Face Shop', origin: 'South Korea', name: 'Herb Day 365 Cleansing Foam', price: 499, originalPrice: 550, ingredients: '9 Herbal Complex, Aloe Vera, Acerola', skinTypes: ['all', 'normal'], concerns: ['daily-refresh'] },

  // Additional Indian-branded face washes so Indian face wash brands >= 20+
  { brand: "Re'equil", origin: 'India', name: 'Oil Control & Anti-Acne Face Wash', price: 325, originalPrice: 350, ingredients: 'Zinc PCA, Citric Acid, Cocamidopropyl Betaine', skinTypes: ['oily', 'acne-prone'], concerns: ['oil-control', 'acne'] },
  { brand: 'Suganda', origin: 'India', name: 'Centella Green Tea Gentle Face Wash', price: 450, originalPrice: 499, ingredients: 'Centella Asiatica, Green Tea, Oat Amino Acids, Panthenol', skinTypes: ['sensitive', 'acne-prone', 'normal'], concerns: ['soothing', 'barrier'] },
  { brand: 'Earth Rhythm', origin: 'India', name: 'Matcha Green Tea Cleansing Balm-to-Wash', price: 399, originalPrice: 495, ingredients: 'Japanese Matcha, Centella, Glycerin', skinTypes: ['combination', 'oily', 'normal'], concerns: ['pores', 'antioxidant'] },
  { brand: "Dr. Sheth's", origin: 'India', name: 'Ceramide & Vitamin C Brightening Face Wash', price: 349, originalPrice: 399, ingredients: 'Ceramide Complex, 1% Vitamin C, Aloe Vera', skinTypes: ['normal', 'dry', 'combination'], concerns: ['dullness', 'barrier'] },
  { brand: 'Conscious Chemist', origin: 'India', name: 'Daily Dissolve Barrier Recovery Gel Cleanser', price: 379, originalPrice: 449, ingredients: 'Ceramides, Oatmeal, Glycerin, Vitamin B5', skinTypes: ['dry', 'sensitive', 'normal'], concerns: ['barrier', 'soothing'] },
  { brand: 'Chemist at Play', origin: 'India', name: 'Hydrating Ceramides + Hyaluronic Face Wash', price: 299, originalPrice: 349, ingredients: 'Ceramides NP/AP, Hyaluronic Acid, Pentavitin', skinTypes: ['dry', 'sensitive', 'combination'], concerns: ['dryness', 'barrier'] },
  { brand: 'Good Vibes', origin: 'India', name: 'Papaya Brightening Deep Cleansing Face Wash', price: 215, originalPrice: 265, ingredients: 'Papaya Fruit Extract, Mulberry, Vitamin E', skinTypes: ['all', 'normal'], concerns: ['glow', 'tan-removal'] },
  { brand: 'Lakmé', origin: 'India', name: 'Blush & Glow Strawberry Gel Face Wash', price: 235, originalPrice: 275, ingredients: 'Strawberry Extract, Antioxidant Beads, Glycerin', skinTypes: ['normal', 'combination'], concerns: ['freshness', 'glow'] },
  { brand: 'Forest Essentials', origin: 'India', name: 'Delicate Facial Cleanser Kashmiri Saffron & Neem', price: 1450, originalPrice: 1450, ingredients: 'Kashmiri Saffron, Pure Neem, Kewra Water, Honey', skinTypes: ['sensitive', 'combination', 'acne-prone'], concerns: ['purifying', 'radiance'] },
  { brand: 'Pilgrim', origin: 'India', name: 'Jeju Volcanic Lava Ash Face Wash with Yugdugu', price: 295, originalPrice: 350, ingredients: 'Jeju Volcanic Lava Ash, White Lotus, Yugdugu', skinTypes: ['oily', 'combination'], concerns: ['oil-control', 'pollution'] },
  { brand: 'Pilgrim', origin: 'India', name: 'Vitamin C Brightening Gel Face Wash', price: 275, originalPrice: 325, ingredients: 'Australian Kakadu Plum, Niacinamide, Glutathione, Vitamin C', skinTypes: ['all', 'normal', 'combination'], concerns: ['brightening', 'dullness', 'glow'], imageUrl: '/assets/aistudio/3e204873c0f4d25c7560556d7de80347_84054488.jpg' },
  { brand: 'Ponds', origin: 'Global / India', name: 'Bright Beauty Anti-Dullness Facewash', price: 249, originalPrice: 289, ingredients: 'Niacinamide (Vitamin B3), Glycerin, Gentle Brightening Micro-Cleansers', skinTypes: ['all', 'normal', 'combination'], concerns: ['dullness', 'brightening'], imageUrl: '/assets/aistudio/690ec36141dc97065bbd9ad34f98ceee_f25afe8b.jpg' },
  { brand: 'Ponds', origin: 'Global / India', name: 'Hydra Miracle Gentle Gel Facewash', price: 269, originalPrice: 310, ingredients: 'Cera-Hyamino (Pro-Ceramides + Hyaluronic Acid), Microbiome-Balancing Actives', skinTypes: ['sensitive', 'dry', 'normal', 'all'], concerns: ['hydration', 'barrier', 'soothing'], imageUrl: '/assets/aistudio/b9f693b29e950e2ac2c208298c193366_ce045437.jpg' },
  { brand: 'mCaffeine', origin: 'India', name: 'Espresso Coffee & Pro-Vitamin B5 Face Wash', price: 299, originalPrice: 349, ingredients: 'Pure Arabica Coffee, Caffeine, Pro-Vitamin B5', skinTypes: ['all', 'normal', 'combination'], concerns: ['puffiness', 'dullness'] },
  { brand: 'Just Herbs', origin: 'India', name: 'Lively Clean Honey & Chandan Herbal Face Wash', price: 325, originalPrice: 375, ingredients: 'Sandalwood, Raw Honey, Rosewater, Ashwagandha', skinTypes: ['dry', 'normal', 'sensitive'], concerns: ['hydration', 'soothing'] },
  { brand: 'Lotus Herbals', origin: 'India', name: 'WhiteGlow Active Skin Whitening + Oil Control Face Wash', price: 245, originalPrice: 285, ingredients: 'Green Tea, Bearberry, Milk Enzymes', skinTypes: ['oily', 'combination'], concerns: ['oil-control', 'brightening'] },
  { brand: 'Kama Ayurveda', origin: 'India', name: 'Rose Jasmine Gentle Facial Cleanser', price: 1295, originalPrice: 1295, ingredients: 'Kannauj Rose, Jasmine Essential Oil, Vetiver, Aloe', skinTypes: ['dry', 'normal', 'sensitive'], concerns: ['hydration', 'calming'] },
  { brand: 'Kaya Clinic', origin: 'India', name: 'Soothing Cleansing Gel for Sensitive Skin', price: 420, originalPrice: 465, ingredients: 'Niacinamide, Zinc, Soap-Free Soothing Base', skinTypes: ['sensitive', 'oily', 'acne-prone'], concerns: ['sensitivity', 'acne'] },
  { brand: 'Kaya Clinic', origin: 'India', name: 'White Lumenis Brightening Beads Cleanser', price: 495, originalPrice: 540, ingredients: 'AHA (Glycolic & Lactic Acid), Niacinamide (Vitamin B3), Vitamin E', skinTypes: ['all', 'normal', 'combination'], concerns: ['brightening', 'uneven-tone', 'dullness'], imageUrl: '/assets/aistudio/7dfd9acf68d4c25c443d8ef294c23d79_1d93cec4.jpg' },
];

interface LipstickCollectionSpec {
  brand: string;
  origin: string;
  name: string;
  subcategory: 'Lipsticks' | 'Lip gloss';
  finish: 'Matte' | 'Glossy' | 'Satin' | 'Creamy';
  price: number;
  originalPrice: number;
  description: string;
  ingredients: string;
  shades: LipstickShade[];
  isTrending?: boolean;
  isBestseller?: boolean;
}

export const LIPSTICK_COLLECTIONS: LipstickCollectionSpec[] = [
  {
    brand: 'M·A·C',
    origin: 'Canada / Global',
    name: 'MACximal Silky Matte Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 2550,
    originalPrice: 2700,
    description: 'Iconic rich-pigment lipstick upgraded with organic coconut oil, shea butter and cocoa seed butter for 12-hour comfortable matte wear.',
    ingredients: 'Cocos Nucifera Oil, Butyrospermum Parkii Butter, Theobroma Cacao Seed Butter, Vitamin E',
    isTrending: true,
    isBestseller: true,
    shades: [
      { name: 'Ruby Woo (Blue-Red)', hex: '#B81D24', finish: 'Matte', inStock: true },
      { name: 'Velvet Teddy (Deep-Tone Beige)', hex: '#A46A5D', finish: 'Matte', inStock: true },
      { name: 'Whirl (Dirty Rose)', hex: '#8F5852', finish: 'Matte', inStock: true },
      { name: 'Mehr (Muted Mauve Pink)', hex: '#A5636E', finish: 'Matte', inStock: true },
      { name: 'Chili (Warm Brick Red)', hex: '#9E342A', finish: 'Matte', inStock: true },
      { name: 'Diva (Intense Burgundy)', hex: '#68192A', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Maybelline New York',
    origin: 'USA / India',
    name: 'Color Sensational Ultimatte Slim Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 499,
    originalPrice: 599,
    description: 'Extreme blurred matte finish with jojoba oil cushion comfort that glides smoothly without tugging.',
    ingredients: 'Isononyl Isononanoate, Simmondsia Chinensis (Jojoba) Seed Oil, Kaolin, Tocopherol',
    isTrending: true,
    shades: [
      { name: 'More Berry', hex: '#7A2540', finish: 'Matte', inStock: true },
      { name: 'More Ruby', hex: '#B5202E', finish: 'Matte', inStock: true },
      { name: 'More Taupe', hex: '#9B6B60', finish: 'Matte', inStock: true },
      { name: 'More Blush', hex: '#C67D7C', finish: 'Matte', inStock: true },
      { name: 'More Buff', hex: '#BA8573', finish: 'Matte', inStock: true },
      { name: 'More Rust', hex: '#9D4433', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Lakmé',
    origin: 'India',
    name: '9 to 5 Primer + Matte Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 480,
    originalPrice: 550,
    description: 'Built-in smoothing primer locks intense matte color in place through 12-hour workdays with one-stroke payoff.',
    ingredients: 'Dimethicone, Ozokerite, Argan Oil, Vitamin E, Mineral Pigments',
    isBestseller: true,
    shades: [
      { name: 'Rosy Sunday', hex: '#B9646A', finish: 'Matte', inStock: true },
      { name: 'Red Coat', hex: '#AD1E2C', finish: 'Matte', inStock: true },
      { name: 'Blushing Nude', hex: '#C48A84', finish: 'Matte', inStock: true },
      { name: 'Plum Pick', hex: '#742945', finish: 'Matte', inStock: true },
      { name: 'Cinnamon Stick', hex: '#8F4D3F', finish: 'Matte', inStock: true },
      { name: 'Crimson Silk', hex: '#9B1F32', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Kay Beauty',
    origin: 'India',
    name: 'Matte Drama Long Stay Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 949,
    originalPrice: 999,
    description: 'Enriched with grape seed oil and red raspberry extract for cushioned, featherlight high-coverage matte lips.',
    ingredients: 'Vitis Vinifera (Grape) Seed Oil, Rubus Idaeus Extract, Shea Butter, Vitamin E',
    isTrending: true,
    shades: [
      { name: 'Action (Warm Rosewood)', hex: '#A35A5B', finish: 'Matte', inStock: true },
      { name: 'Suspense (Cinnamon Nude)', hex: '#9C6253', finish: 'Matte', inStock: true },
      { name: 'Spotlight (Classic Crimson)', hex: '#B31D2D', finish: 'Matte', inStock: true },
      { name: 'Thriller (Deep Wine)', hex: '#632032', finish: 'Matte', inStock: true },
      { name: 'Romance (Soft Mauve)', hex: '#B57480', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Sugar Cosmetics',
    origin: 'India',
    name: 'Matte As Hell Crayon Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 799,
    originalPrice: 899,
    description: 'Richly pigmented crayon with an ultra-soft velvety matte glide calibrated for Indian undertones.',
    ingredients: 'Caprylyl Methicone, Synthetic Beeswax, Jojoba Esters, Vitamin E',
    isBestseller: true,
    shades: [
      { name: '01 Scarlett O’Hara', hex: '#B7222B', finish: 'Matte', inStock: true },
      { name: '07 Viola (Mauve Plum)', hex: '#884359', finish: 'Matte', inStock: true },
      { name: '11 Elle Woods (Nude Pink)', hex: '#B77974', finish: 'Matte', inStock: true },
      { name: '14 Claire Redfield (Rust)', hex: '#973C2D', finish: 'Matte', inStock: true },
      { name: '18 Rosalind (Pink Nude)', hex: '#C27D7B', finish: 'Matte', inStock: true },
      { name: '22 Honey Rider (Peachy Nude)', hex: '#BE7864', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Charlotte Tilbury',
    origin: 'UK',
    name: 'Matte Revolution Hydrating Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Matte',
    price: 3150,
    originalPrice: 3450,
    description: 'Lipstick Tree & Orchid extracts soften and hydrate while 3D glowing pigments create fuller-looking cashmere-matte lips.',
    ingredients: 'Bixa Orellana (Lipstick Tree) Extract, Orchid Extract, Triglycerides, Vitamin E',
    isTrending: true,
    shades: [
      { name: 'Pillow Talk Original', hex: '#C48480', finish: 'Matte', inStock: true },
      { name: 'Pillow Talk Medium', hex: '#A45A59', finish: 'Matte', inStock: true },
      { name: 'Walk of No Shame', hex: '#923A3B', finish: 'Matte', inStock: true },
      { name: 'Very Victoria (Taupe Nude)', hex: '#9F746A', finish: 'Matte', inStock: true },
      { name: 'Red Carpet Red', hex: '#B81C26', finish: 'Matte', inStock: true },
    ],
  },
  {
    brand: 'Faces Canada',
    origin: 'Canada / India',
    name: 'Weightless Crème Finish Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Creamy',
    price: 299,
    originalPrice: 349,
    description: 'Almond oil, shea butter and jojoba oil creamy formula delivering hydrated cushion color with one glide.',
    ingredients: 'Prunus Amygdalus Dulcis (Sweet Almond) Oil, Shea Butter, Jojoba Oil, Vitamin E',
    shades: [
      { name: 'Pretty Sepia', hex: '#976054', finish: 'Creamy', inStock: true },
      { name: 'Buff Nude', hex: '#B87C6F', finish: 'Creamy', inStock: true },
      { name: 'Soft Coral', hex: '#D06E63', finish: 'Creamy', inStock: true },
      { name: 'Wine Crush', hex: '#71263B', finish: 'Creamy', inStock: true },
      { name: 'Spiced Rose', hex: '#AA5A63', finish: 'Creamy', inStock: true },
    ],
  },
  {
    brand: 'Swiss Beauty',
    origin: 'India',
    name: 'Pure Satin Velvet Crème Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Satin',
    price: 249,
    originalPrice: 299,
    description: 'Luminous satin-sheen pigment enriched with rosehip oil for comfortable all-day moisture.',
    ingredients: 'Rosa Canina Fruit Oil, Tocopheryl Acetate, Ricinus Communis Seed Oil',
    shades: [
      { name: '201 Bare Rose', hex: '#BA7675', finish: 'Satin', inStock: true },
      { name: '204 Caramel Latte', hex: '#9E6251', finish: 'Satin', inStock: true },
      { name: '209 Crimson Velvet', hex: '#A71E2E', finish: 'Satin', inStock: true },
      { name: '214 Plum Berry', hex: '#752946', finish: 'Satin', inStock: true },
      { name: '218 Blush Petal', hex: '#CA848A', finish: 'Satin', inStock: true },
    ],
  },
  {
    brand: 'Colorbar',
    origin: 'India',
    name: 'Sinful Matte & Satin Lipcolor Edit',
    subcategory: 'Lipsticks',
    finish: 'Satin',
    price: 1100,
    originalPrice: 1200,
    description: 'Sea-fennel and vitamin E satin-velvet bullet lipstick with crisp magnetic closure and rich opacity.',
    ingredients: 'Crithmum Maritimum Extract, Vitamin E, Candelilla Wax, Shea Glycerides',
    shades: [
      { name: 'Bitten (Deep Berry)', hex: '#6B243B', finish: 'Satin', inStock: true },
      { name: 'Highbrow (Warm Mocha)', hex: '#8E564A', finish: 'Satin', inStock: true },
      { name: 'Siren (True Scarlet)', hex: '#B41F2C', finish: 'Satin', inStock: true },
      { name: 'Envy (Rose Mauve)', hex: '#AD6971', finish: 'Satin', inStock: true },
      { name: 'Bare Dare (Peachy Taupe)', hex: '#BA8070', finish: 'Satin', inStock: true },
    ],
  },
  {
    brand: 'NYX Professional Makeup',
    origin: 'USA',
    name: 'Fat Oil Lip Drip Gloss & Shine Stain',
    subcategory: 'Lip gloss',
    finish: 'Glossy',
    price: 899,
    originalPrice: 999,
    description: 'Cushioned cloudberry & raspberry oil lip gloss delivering 12-hour high-shine hydration without stickiness.',
    ingredients: 'Rubus Chamaemorus Seed Oil, Rubus Idaeus Seed Oil, Squalane, Mineral Pigments',
    shades: [
      { name: 'My Main (Clear Shine)', hex: '#F3DDE1', finish: 'Glossy', inStock: true },
      { name: 'Missed Call (Sheer Berry)', hex: '#A84863', finish: 'Glossy', inStock: true },
      { name: 'Follow Back (Warm Caramel)', hex: '#A76A58', finish: 'Glossy', inStock: true },
      { name: 'Status Update (Espresso Tint)', hex: '#6E453B', finish: 'Glossy', inStock: true },
      { name: 'Supermodel (Soft Pink)', hex: '#D48292', finish: 'Glossy', inStock: true },
    ],
  },
  {
    brand: 'Fenty Beauty',
    origin: 'USA / Global',
    name: 'Gloss Bomb Universal Lip Luminizer',
    subcategory: 'Lip gloss',
    finish: 'Glossy',
    price: 2150,
    originalPrice: 2350,
    description: 'Glass-shine non-sticky conditioning lip gloss infused with shea butter for instant fullness.',
    ingredients: 'Butyrospermum Parkii (Shea) Butter, Tocopheryl Acetate, Peach-Vanilla Aroma',
    isTrending: true,
    shades: [
      { name: 'Fenty Glow (Rose Nude)', hex: '#C67B6E', finish: 'Glossy', inStock: true },
      { name: 'Fu$$y (Dusty Pink)', hex: '#D48592', finish: 'Glossy', inStock: true },
      { name: 'Hot Chocolit (Rich Brown)', hex: '#77453A', finish: 'Glossy', inStock: true },
      { name: 'Glass Slipper (Crystal Clear)', hex: '#F6EBEB', finish: 'Glossy', inStock: true },
      { name: 'Cheeky (Bright Red-Orange)', hex: '#C94238', finish: 'Glossy', inStock: true },
    ],
  },
  {
    brand: 'Huda Beauty',
    origin: 'UAE / Global',
    name: 'Power Bullet Creamy & Matte Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Creamy',
    price: 2250,
    originalPrice: 2450,
    description: 'Ultra-saturated sweet almond oil and rosehip formula with sculpted diamond tip for crisp lip lining.',
    ingredients: 'Sweet Almond Oil, Rosa Canina Oil, Jojoba Wax, Rich Mineral Pigments',
    shades: [
      { name: 'Interview (Warm Peachy Nude)', hex: '#B97865', finish: 'Creamy', inStock: true },
      { name: 'Prom Night (Pink Rose)', hex: '#B66673', finish: 'Creamy', inStock: true },
      { name: 'El Cinco de Mayo (Crimson)', hex: '#B6222B', finish: 'Creamy', inStock: true },
      { name: 'Graduation Day (Soft Rose)', hex: '#A56368', finish: 'Creamy', inStock: true },
      { name: 'Ladies Night (Plum Berry)', hex: '#732944', finish: 'Creamy', inStock: true },
    ],
  },
  {
    brand: 'e.l.f. Cosmetics',
    origin: 'USA',
    name: 'O Face Satin Hyaluronic Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Satin',
    price: 950,
    originalPrice: 1050,
    description: 'Marula oil, squalane and jojoba esters in a richly nourishing 1-swipe satin lipstick.',
    ingredients: 'Sclerocarya Birrea (Marula) Seed Oil, Squalane, Jojoba Esters',
    shades: [
      { name: 'Standing Ovation (Mauve)', hex: '#A6636C', finish: 'Satin', inStock: true },
      { name: 'Effortless (Warm Taupe)', hex: '#9D6C5E', finish: 'Satin', inStock: true },
      { name: 'Vocal (True Red)', hex: '#B5202D', finish: 'Satin', inStock: true },
      { name: 'No Regrets (Rich Berry)', hex: '#6B243B', finish: 'Satin', inStock: true },
      { name: 'Dirty Talk (Rose Nude)', hex: '#BE7A77', finish: 'Satin', inStock: true },
    ],
  },
  {
    brand: 'Renee Cosmetics',
    origin: 'India',
    name: 'Madness PH Stick & Velvet Lip Duo',
    subcategory: 'Lipsticks',
    finish: 'Glossy',
    price: 499,
    originalPrice: 549,
    description: 'Custom pH-adaptive glossy balm & plush rose tint infused with jojoba and shea butter.',
    ingredients: 'Simmondsia Chinensis Oil, Shea Butter, Vitamin E, Adaptive Rose Pigments',
    shades: [
      { name: 'Natural Flush Pink', hex: '#D16C84', finish: 'Glossy', inStock: true },
      { name: 'Petal Honey Gloss', hex: '#CA8480', finish: 'Glossy', inStock: true },
      { name: 'Cherry Drip', hex: '#A8263C', finish: 'Glossy', inStock: true },
      { name: 'Cocoa Caramel', hex: '#8C5849', finish: 'Glossy', inStock: true },
    ],
  },
  {
    brand: 'Mars Cosmetics',
    origin: 'India',
    name: 'Creamy Matte Non-Transfer Bullet Lipstick',
    subcategory: 'Lipsticks',
    finish: 'Creamy',
    price: 229,
    originalPrice: 279,
    description: 'Accessible high-payoff creamy-matte bullet lipstick tailored for everyday Indian festive and college looks.',
    ingredients: 'Avocado Oil, Shea Butter, Carnauba Wax, Tocopherol',
    shades: [
      { name: '01 Chai Biscuit (Brown Nude)', hex: '#985F51', finish: 'Creamy', inStock: true },
      { name: '04 Khoobsurat (Rose Pink)', hex: '#B9646D', finish: 'Creamy', inStock: true },
      { name: '08 Maroon Muse', hex: '#6B243B', finish: 'Creamy', inStock: true },
      { name: '12 Sindoori Red', hex: '#AE1D28', finish: 'Creamy', inStock: true },
      { name: '15 Caramel Peach', hex: '#C67B66', finish: 'Creamy', inStock: true },
    ],
  },
];

const HOUSE_SHADES_BY_SUB: Record<string, { finish: 'Matte' | 'Glossy' | 'Satin' | 'Creamy'; shades: LipstickShade[] }> = {
  'Velours Matte Lipstick': {
    finish: 'Matte',
    shades: [
      { name: 'Deep Burgundy', hex: '#6B243B', finish: 'Matte', inStock: true },
      { name: 'Dusty Rosewood', hex: '#9E4758', finish: 'Matte', inStock: true },
      { name: 'Spiced Chai', hex: '#965A4C', finish: 'Matte', inStock: true },
      { name: 'Mauve Suede', hex: '#A46D77', finish: 'Matte', inStock: true },
      { name: 'Velvet Crimson', hex: '#AC1F2D', finish: 'Matte', inStock: true },
    ],
  },
  'Dew Drop Botanical Lip Gloss': {
    finish: 'Glossy',
    shades: [
      { name: 'Petal Clear', hex: '#F4DFE3', finish: 'Glossy', inStock: true },
      { name: 'Rose Quartz', hex: '#D48491', finish: 'Glossy', inStock: true },
      { name: 'Toasted Cocoa', hex: '#885346', finish: 'Glossy', inStock: true },
      { name: 'Cherry Nectar', hex: '#AF3549', finish: 'Glossy', inStock: true },
    ],
  },
};

export function buildFaceWashAndLipstickAdditions(
  existingBrands: Brand[],
  existingProducts: Product[],
  now: string,
): { newBrands: Brand[]; newProducts: Product[]; updatedExisting: boolean } {
  const newBrands: Brand[] = [];
  const newProducts: Product[] = [];
  let updatedExisting = false;

  let nextBrandId = existingBrands.length === 0 ? 700 : Math.max(700, ...existingBrands.map((b) => b.id)) + 1;
  let nextProductId = existingProducts.length === 0 ? 2000 : Math.max(2000, ...existingProducts.map((p) => p.id)) + 1;

  const brandMap = new Map<string, Brand>();
  for (const b of existingBrands) {
    brandMap.set(slugify(b.name), b);
  }

  const ensureBrand = (name: string, origin: string): Brand => {
    const sl = slugify(name);
    const existing = brandMap.get(sl);
    if (existing) return existing;
    const created: Brand = {
      id: nextBrandId++,
      name,
      slug: sl,
      origin,
      tagline: `${name} Verified Edit`,
      description: `Authentic beauty and personal care formulas from ${name}.`,
      isFeatured: false,
    };
    brandMap.set(sl, created);
    newBrands.push(created);
    return created;
  };

  const existingKeys = new Set(
    existingProducts.map((p) => slugify(p.name)),
  );

  // 1. Sync 115+ Face Washes (PDF 20 brands + 15+ extra Indian brands + verified uploaded photos)
  for (const fw of FACE_WASH_ENTRIES) {
    const b = ensureBrand(fw.brand, fw.origin);
    const fullTitle = fw.name.toLowerCase().includes(fw.brand.toLowerCase())
      ? fw.name
      : `${fw.brand} ${fw.name}`;
    const key = slugify(fullTitle);
    const searchUrl = makeImageSearchUrl(fw.brand, fw.name);

    const already = existingProducts.find((p) => slugify(p.name) === key || p.slug === key);
    if (already) {
      if (!already.imageSearchUrl) {
        already.imageSearchUrl = searchUrl;
        updatedExisting = true;
      }
      if (fw.imageUrl && !already.customImage) {
        already.images = [fw.imageUrl];
        already.imageStatus = 'VERIFIED';
        already.customImage = true;
        updatedExisting = true;
      }
      continue;
    }
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);

    const id = nextProductId++;
    newProducts.push({
      id,
      sku: `HS-FW-${String(id).padStart(4, '0')}`,
      name: fullTitle,
      slug: `${key}-${id}`,
      brandId: b.id,
      categoryId: 1,
      subcategory: 'Face washes',
      price: fw.price,
      originalPrice: fw.originalPrice,
      description: `${fullTitle} gently removes excess oil, sunscreen, and daily impurities while respecting your moisture barrier. Key actives: ${fw.ingredients}.`,
      ingredients: fw.ingredients,
      benefits: [
        'Clears pores without tight, stripped skin',
        `Formulated for ${fw.skinTypes.slice(0, 3).join(', ')} skin`,
        'Balanced daily pH cleanser',
      ],
      howToUse: 'Massage a coin-sized amount onto damp face for 30 seconds morning and night, then rinse with lukewarm water.',
      variants: ['100 ml', '150 ml', '250 ml'],
      skinTypes: fw.skinTypes,
      hairTypes: [],
      occasions: ['everyday', 'morning', 'nighttime'],
      tags: ['face wash', 'cleanser', ...fw.concerns, ...fw.skinTypes, fw.origin.toLowerCase()],
      images: fw.imageUrl ? [fw.imageUrl] : [],
      imageStatus: fw.imageUrl ? 'VERIFIED' : 'PLACEHOLDER',
      customImage: fw.imageUrl ? true : undefined,
      imageSearchUrl: searchUrl,
      stockQuantity: 35,
      lowStockThreshold: 8,
      ratingAvg: 4.6,
      reviewCount: 14,
      isTrending: fw.brand === 'Minimalist' || fw.brand === 'Dot & Key' || fw.brand === 'Cetaphil' || Boolean(fw.imageUrl),
      isBestseller: fw.brand === 'Cetaphil' || fw.brand === 'CeraVe' || fw.brand === 'Minimalist' || fw.brand === 'Himalaya',
      isNewArrival: fw.brand === 'Foxtale' || fw.brand === 'Aqualogica' || fw.brand === 'Pilgrim' || fw.brand === 'Ponds',
      isAiRecommended: true,
      isActive: true,
      createdAt: now,
    });
  }

  // 2. Sync Extensive Lipstick Collections + Enrich Existing Lipsticks with Shades & Finish
  for (const lip of LIPSTICK_COLLECTIONS) {
    const b = ensureBrand(lip.brand, lip.origin);
    const fullTitle = lip.name.toLowerCase().includes(lip.brand.toLowerCase())
      ? lip.name
      : `${lip.brand} ${lip.name}`;
    const key = slugify(fullTitle);
    const searchUrl = makeImageSearchUrl(lip.brand, lip.name);

    const existingSameBrandLip = existingProducts.find(
      (p) =>
        p.categoryId === 2 &&
        (p.subcategory === 'Lipsticks' || p.subcategory === 'Lip gloss') &&
        (slugify(p.name) === key ||
          (p.brandId === b.id && p.name.toLowerCase().includes(lip.name.split(' ')[0].toLowerCase()))),
    );

    if (existingSameBrandLip) {
      existingSameBrandLip.finish = lip.finish;
      existingSameBrandLip.shades = lip.shades;
      existingSameBrandLip.variants = lip.shades.map((s) => s.name);
      if (!existingSameBrandLip.imageSearchUrl) existingSameBrandLip.imageSearchUrl = searchUrl;
      continue;
    }

    if (existingKeys.has(key)) continue;
    existingKeys.add(key);

    const id = nextProductId++;
    newProducts.push({
      id,
      sku: `HS-LIP-${String(id).padStart(4, '0')}`,
      name: fullTitle,
      slug: `${key}-${id}`,
      brandId: b.id,
      categoryId: 2,
      subcategory: lip.subcategory,
      price: lip.price,
      originalPrice: lip.originalPrice,
      description: lip.description,
      ingredients: lip.ingredients,
      benefits: [
        `${lip.finish} finish with cushioned comfort`,
        `${lip.shades.length} curated wearable shades`,
        'Calibrated for warm, olive, neutral & deep undertones',
      ],
      howToUse: 'Swipe directly from the center of your lips outward. Dab once with tissue and reapply for deeper color intensity.',
      variants: lip.shades.map((s) => s.name),
      finish: lip.finish,
      shades: lip.shades,
      skinTypes: ['all'],
      hairTypes: [],
      occasions: ['everyday', 'party', 'wedding', 'date'],
      tags: ['lipstick', lip.finish.toLowerCase(), ...lip.shades.map((s) => s.name.toLowerCase())],
      images: [],
      imageStatus: 'PLACEHOLDER',
      imageSearchUrl: searchUrl,
      stockQuantity: 40,
      lowStockThreshold: 6,
      ratingAvg: 4.8,
      reviewCount: 22,
      isTrending: Boolean(lip.isTrending),
      isBestseller: Boolean(lip.isBestseller),
      isNewArrival: lip.brand === 'Kay Beauty' || lip.brand === 'Renee Cosmetics',
      isAiRecommended: true,
      isActive: true,
      createdAt: now,
    });
  }

  // Enrich any remaining lipsticks/lip glosses already in DB with structured shade swatches
  for (const prod of [...existingProducts, ...newProducts]) {
    if (prod.categoryId !== 2) continue;
    if (prod.shades && prod.shades.length > 0) continue;
    if (!/lipstick|lip\s*gloss|lip\s*tint|crayon/i.test(`${prod.name} ${prod.subcategory}`)) continue;

    const matchedHouse = Object.entries(HOUSE_SHADES_BY_SUB).find(([k]) =>
      prod.name.toLowerCase().includes(k.toLowerCase()),
    );
    if (matchedHouse) {
      prod.finish = matchedHouse[1].finish;
      prod.shades = matchedHouse[1].shades;
      prod.variants = matchedHouse[1].shades.map((s) => s.name);
    } else {
      const palette = ['#9E4758', '#6B243B', '#B81D24', '#B77974', '#8F5852'];
      const inferredFinish: 'Matte' | 'Glossy' | 'Satin' | 'Creamy' = /gloss|oil|shine/i.test(prod.name)
        ? 'Glossy'
        : /creme|cream/i.test(prod.name)
          ? 'Creamy'
          : /satin/i.test(prod.name)
            ? 'Satin'
            : 'Matte';
      prod.finish = prod.finish || inferredFinish;
      prod.shades = (prod.variants.length > 0 ? prod.variants : ['Soft Rose', 'Warm Nude', 'Berry Wine', 'Spiced Mocha']).map(
        (v, idx) => ({
          name: v,
          hex: palette[idx % palette.length],
          finish: inferredFinish,
          inStock: true,
        }),
      );
    }
  }

  return { newBrands, newProducts, updatedExisting };
}
