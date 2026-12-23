export type UserRole = 'CUSTOMER' | 'ADMIN';
export type MembershipTier = 'ROSE' | 'GOLD' | 'PLATINUM';
export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';
export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED' | 'COD_PENDING';
export type PaymentMethod =
  | 'COD'
  | 'UPI'
  | 'GOOGLE_PAY'
  | 'PHONEPE'
  | 'PAYTM'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'NET_BANKING'
  | 'RAZORPAY_SANDBOX'
  | 'UPI_SANDBOX';
export type DiscountType = 'PERCENTAGE' | 'FIXED' | 'BOGO' | 'FREE_SHIPPING';
export type ModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: number;
  email: string;
  passwordHash: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  resetTokenHash?: string;
  resetTokenExpiresAt?: string;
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
  updatedAt: string;
}

export interface Address {
  id: number;
  userId: number;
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
  categoryId: number;
  subcategory: string;
  price: number;
  originalPrice: number;
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  variants: string[];
  optionDefinitions?: ProductOptionDefinition[];
  productVariants?: ProductVariant[];
  sizeChartKey?: string;
  customSizeChart?: SizeChart;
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
  ratingAvg: number;
  reviewCount: number;
  isTrending: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isAiRecommended: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface ProductReview {
  id: number;
  productId: number;
  userId?: number;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  status: ModerationStatus;
  createdAt: string;
}

export interface CartItem {
  id: number;
  userId: number;
  productId: number;
  variantId?: string;
  variantSku?: string;
  variantLabel: string;
  variantOptions?: Record<string, string>;
  variantImageUrl?: string;
  variantShadeHex?: string;
  quantity: number;
}

export interface WishlistItem {
  id: number;
  userId: number;
  productId: number;
  variantId?: string;
  variantSku?: string;
  variantLabel?: string;
  variantOptions?: Record<string, string>;
  variantImageUrl?: string;
  variantShadeHex?: string;
  createdAt: string;
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  minTier?: MembershipTier;
  applicableCategorySlugs?: string[];
  applicableSubcategories?: string[];
  firstOrderOnly: boolean;
  validFrom: string;
  validUntil: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}

export interface OrderItem {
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
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  shippingAddress: Omit<Address, 'id' | 'userId' | 'isDefault'>;
  items: OrderItem[];
  subtotal: number;
  couponCode?: string;
  couponDiscount: number;
  membershipDiscount: number;
  deliveryCharge: number;
  gstRate?: number;
  gstAmount?: number;
  isFirstThreeOrders?: boolean;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  freeGiftNote?: string;
  returnReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: number;
  orderId: number;
  provider: string;
  providerOrderId: string;
  providerPaymentId?: string;
  amount: number;
  currency: 'INR';
  status: 'CREATED' | 'VERIFIED' | 'FAILED' | 'REFUNDED';
  signatureVerified: boolean;
  createdAt: string;
}

export interface MembershipConfig {
  tier: MembershipTier;
  displayName: string;
  minSpend: number;
  discountPercent: number;
  benefits: string[];
  samplePerks: string;
}

export interface MembershipTransaction {
  id: number;
  userId: number;
  orderId?: number;
  transactionType:
    | 'ORDER_SPEND'
    | 'REFUND_REVERSAL'
    | 'REWARD_REDEEMED'
    | 'TIER_UPGRADE'
    | 'POINTS_EARNED'
    | 'REVIEW_REWARD'
    | 'BIRTHDAY'
    | 'REFERRAL'
    | 'REVIEW'
    | 'REDEEMED';
  amount: number;
  description: string;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  sessionKey: string;
  userId?: number;
  role: 'user' | 'assistant';
  content: string;
  recommendedProductIds: number[];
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
  isPublished: boolean;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  userId?: number;
  authorName: string;
  category: string;
  title: string;
  body: string;
  likesCount: number;
  status: ModerationStatus;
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
  isActive: boolean;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  createdAt: string;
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
  fullSizeProductSlug?: string;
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
  status: 'SAVED' | 'IN_CART' | 'ORDERED';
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

export interface HerSpaceDB {
  users: User[];
  userProfiles: UserProfile[];
  addresses: Address[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
  reviews: ProductReview[];
  cartItems: CartItem[];
  wishlist: WishlistItem[];
  coupons: Coupon[];
  orders: Order[];
  payments: PaymentRecord[];
  memberships: MembershipConfig[];
  membershipTransactions: MembershipTransaction[];
  chatMessages: ChatMessage[];
  articles: BeautyArticle[];
  communityPosts: CommunityPost[];
  promoBanners: PromoBanner[];
  newsletter: NewsletterSubscriber[];
  userCartCoupons: Record<string, string>;
  // Advanced HerSpace ecosystem collections
  discoverySamples?: DiscoverySample[];
  discoveryKits?: DiscoveryKit[];
  savedDiscoveryBoxes?: SavedDiscoveryBox[];
  wardrobeItems?: WardrobeItem[];
  wardrobeOutfits?: WardrobeOutfit[];
  weeklyPlans?: WeeklyOutfitPlan[];
  savedTryOnLooks?: SavedTryOnLook[];
  freebieRules?: FreebieRule[];
  userSelectedFreebies?: Record<string, number>;
  beautyCalendar?: BeautyCalendarEntry[];
  wishlistCollections?: WishlistCollection[];
  beautyShelf?: BeautyShelfItem[];
  claimedRewards?: Record<string, string[]>;
  sizeCharts?: SizeChart[];
}
