export type UserRole = 'CUSTOMER' | 'ADMIN';
export type MembershipTier = 'ROSE' | 'GOLD' | 'PLATINUM';

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
}

export interface UserProfile {
  userId: number;
  skinType?: string;
  skinConcerns: string[];
  hairType?: string;
  hairConcerns: string[];
  preferredMakeupStyles: string[];
  favouriteBrands: string[];
  productPreferences: string[];
  shoppingBudget?: number;
  preferredColours: string[];
  fashionPreferences: string[];
  updatedAt?: string;
}

export interface Address {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  area?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface ActiveDeliveryLocation {
  label?: string;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressId?: number;
  formattedAddress?: string;
  source: 'gps' | 'search' | 'saved_address' | 'pin';
}

export interface DeliveryServiceability {
  serviceable: boolean;
  postalCode: string;
  country: string;
  city: string;
  state: string;
  area: string;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  estimatedDeliveryRange: string;
  codAvailable: boolean;
  dispatchTier: string;
  message: string;
  verificationError?: boolean;
}

export interface LocationSuggestion {
  id: string;
  displayLabel: string;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  lat?: number;
  lon?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  heroImageUrl: string;
  subcategories: string[];
  displayOrder: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  origin: string;
  tagline: string;
  description: string;
  isFeatured: boolean;
  officialUrl?: string;
}

export type ProductOptionDisplayType = 'swatch' | 'button' | 'dropdown';
export type VariantAvailability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';

export interface ProductOptionValue {
  value: string;
  code?: string;
  hex?: string;
  undertone?: string;
  finish?: string;
  swatchImageUrl?: string;
}

export interface ProductOptionDefinition {
  key: string;
  label: string;
  displayType: ProductOptionDisplayType;
  required: boolean;
  values: ProductOptionValue[];
}

export interface ProductVariant {
  id: string;
  productId: number;
  sku: string;
  options: Record<string, string>;
  label: string;
  price: number;
  originalPrice: number;
  stockQuantity: number;
  availability: VariantAvailability;
  images: string[];
  shadeCode?: string;
  shadeHex?: string;
  finish?: string;
  undertone?: string;
  dimensions?: string;
  weight?: string;
}

export interface SizeChart {
  id: string;
  categoryKey: string;
  title: string;
  brandSlug?: string;
  productId?: number;
  note?: string;
  columns: string[];
  rows: Record<string, string>[];
  isAdminConfigured?: boolean;
}

export interface LipstickShade {
  name: string;
  hex: string;
  finish?: 'Matte' | 'Glossy' | 'Satin' | 'Creamy';
  imageUrl?: string;
  inStock?: boolean;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  brandId: number;
  brandName: string;
  brandSlug: string;
  brandOfficialUrl?: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  subcategory: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  variants: string[];
  optionDefinitions?: ProductOptionDefinition[];
  productVariants?: ProductVariant[];
  sizeChartKey?: string;
  customSizeChart?: SizeChart;
  resolvedSizeChart?: SizeChart;
  finish?: 'Matte' | 'Glossy' | 'Satin' | 'Creamy';
  shades?: LipstickShade[];
  skinTypes: string[];
  hairTypes: string[];
  occasions: string[];
  tags: string[];
  images: string[];
  imageStatus?: 'VERIFIED' | 'PLACEHOLDER';
  customImage?: boolean;
  imageSearchUrl?: string;
  spfRating?: string;
  stockQuantity: number;
  lowStockThreshold: number;
  inStock: boolean;
  ratingAvg: number;
  reviewCount: number;
  isTrending: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isAiRecommended: boolean;
  isActive: boolean;
  matchReason?: string;
}

export interface ProductReview {
  id: number;
  productId: number;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  status: string;
  createdAt: string;
}

export interface CartItem {
  id: number;
  productId: number;
  variantId?: string;
  variantSku?: string;
  variantLabel: string;
  variantOptions?: Record<string, string>;
  variantImageUrl?: string;
  variantShadeHex?: string;
  quantity: number;
  unitPrice?: number;
  lineTotal: number;
  product: Product;
}

export interface VariantSelectionMeta {
  variantId?: string;
  variantSku?: string;
  variantLabel?: string;
  variantOptions?: Record<string, string>;
  variantImageUrl?: string;
  variantShadeHex?: string;
}

export interface WishlistEntry {
  id: number;
  productId: number;
  variantId?: string;
  variantSku?: string;
  variantLabel?: string;
  variantOptions?: Record<string, string>;
  variantImageUrl?: string;
  variantShadeHex?: string;
  unitPrice?: number;
  createdAt: string;
  product: Product;
}

export interface CartSummary {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  couponCode: string;
  couponError: string;
  couponDiscount: number;
  membershipTier: MembershipTier;
  membershipDiscountPercent: number;
  membershipDiscount: number;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  gstRate: number;
  gstAmount: number;
  isFirstThreeOrders: boolean;
  priorOrderCount: number;
  totalAmount: number;
  freeGiftNote?: string;
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'BOGO' | 'FREE_SHIPPING';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  minTier?: MembershipTier;
  applicableCategorySlugs?: string[];
  applicableSubcategories?: string[];
  firstOrderOnly: boolean;
  validFrom: string;
  validUntil: string;
  usedCount: number;
  isActive: boolean;
}

export interface MembershipConfig {
  tier: MembershipTier;
  displayName: string;
  minSpend: number;
  discountPercent: number;
  benefits: string[];
  samplePerks: string;
}

export interface MembershipStatus {
  tier: MembershipTier;
  displayName: string;
  discountPercent: number;
  benefits: string[];
  samplePerks: string;
  eligibleSpend: number;
  nextTier: { tier: MembershipTier; displayName: string; minSpend: number } | null;
  remainingToNext: number;
  progressPercent: number;
  allTiers: MembershipConfig[];
  transactions: {
    id: number;
    transactionType: string;
    amount: number;
    description: string;
    createdAt: string;
  }[];
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  shippingAddress: {
    label: string;
    recipientName: string;
    phone: string;
    line1: string;
    line2?: string;
    area?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: {
    productId: number;
    productName: string;
    brandName: string;
    imageUrl: string;
    variantId?: string;
    variantSku?: string;
    variantLabel: string;
    variantOptions?: Record<string, string>;
    variantShadeHex?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  couponCode?: string;
  couponDiscount: number;
  membershipDiscount: number;
  deliveryCharge: number;
  gstRate?: number;
  gstAmount?: number;
  isFirstThreeOrders?: boolean;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  freeGiftNote?: string;
  returnReason?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  recommendedProducts: Product[];
  createdAt: string;
}

export interface BeautyArticle {
  id: number;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  body: string;
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  authorName: string;
  category: string;
  title: string;
  body: string;
  likesCount: number;
  status: string;
  createdAt: string;
}

export interface PromoBanner {
  id: number;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetPath: string;
  couponCode?: string;
}

export interface DiscoverySampleReview {
  id: number;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DiscoverySample {
  id: number;
  sku: string;
  name: string;
  brandName: string;
  category: 'Skincare' | 'Makeup' | 'Haircare' | 'Fragrance' | 'Body Care';
  sampleSize: string;
  pointsRequired: number;
  fullSizePrice: number;
  description: string;
  ingredients: string;
  ratingAvg: number;
  reviews: DiscoverySampleReview[];
}

export interface DiscoveryKit {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  maxSamples: number;
  pointsAllowance: number;
  price: number;
  freebieName: string;
  sampleIds: number[];
}

export interface SavedDiscoveryBox {
  id: number;
  userId: number;
  kitName: string;
  sampleIds: number[];
  totalPoints: number;
  freebieName: string;
  boxPrice: number;
  status: string;
  createdAt: string;
}

export interface WardrobeItem {
  id: number;
  userId: number;
  name: string;
  category: string;
  color: string;
  brand: string;
  season: string;
  imageDataUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface WardrobeOutfit {
  id: number;
  userId: number;
  name: string;
  occasion: string;
  itemIds: number[];
  notes?: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface WeeklyOutfitPlan {
  userId: number;
  days: Record<string, { outfitId?: number; note?: string }>;
}

export interface SavedTryOnLook {
  id: number;
  userId: number;
  category: 'Makeup' | 'Jewellery' | 'Sunglasses' | 'Outfits';
  itemName: string;
  shadeName: string;
  shadeHex: string;
  photoDataUrl?: string;
  linkedProductId?: number;
  createdAt: string;
}

export interface FreebieRule {
  id: number;
  title: string;
  type: 'CART_THRESHOLD' | 'WELCOME' | 'BIRTHDAY' | 'MYSTERY' | 'SEASONAL' | 'MEMBERSHIP';
  minCartValue: number;
  minTier?: MembershipTier;
  giftDescription: string;
  eligibilityNote: string;
  isConfiguredByAdmin: boolean;
  isActive: boolean;
  eligible?: boolean;
  remaining?: number;
}

export interface BeautyCalendarEntry {
  id: number;
  userId: number;
  title: string;
  routineType: 'AM Skincare' | 'PM Skincare' | 'Haircare' | 'Product Reminder';
  days: string[];
  productName: string;
  notes?: string;
  completedDates: string[];
}

export interface WishlistCollection {
  id: number;
  userId: number;
  name: string;
  occasion: string;
  productIds: number[];
  createdAt: string;
}

export interface BeautyShelfItem {
  id: number;
  userId: number;
  name: string;
  brandName: string;
  category: string;
  status: 'IN_USE' | 'FAVORITE' | 'FINISHED';
  openedDate?: string;
  notes?: string;
  createdAt: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'category'; slug: string; subcategory?: string; brand?: string }
  | { page: 'catalog'; category?: string; subcategory?: string; brand?: string; filter?: string; q?: string; minPrice?: number; maxPrice?: number }
  | { page: 'product'; id: number | string }
  | { page: 'wishlist' }
  | { page: 'cart'; checkout?: boolean }
  | { page: 'auth'; mode?: 'login' | 'register' | 'forgot' | 'admin-setup'; returnTo?: AppRoute }
  | { page: 'profile'; tab?: 'profile' | 'orders' | 'wishlist' | 'addresses' | 'wardrobe' | 'discovery' | 'rewards' | 'freebies' | 'looks' | 'shelf' | 'coupons' | 'reviews' }
  | { page: 'membership' }
  | { page: 'offers' }
  | { page: 'community' }
  | { page: 'discovery' }
  | { page: 'tryon' }
  | { page: 'wardrobe' }
  | { page: 'freebies' }
  | { page: 'hub'; tab?: 'style-match' | 'occasions' | 'calendar' | 'collections' | 'shelf' | 'gifts' }
  | { page: 'admin' };
