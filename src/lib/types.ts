export type StockStatus = "available" | "out_of_stock" | "enquire" | "discontinued";

export type Category = {
  id: number;
  slug: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  image: string;
  parentId: number | null;
  sortOrder: number;
  isSample: boolean;
  productCount?: number;
};

export type ProductImage = {
  id: number;
  productId: number;
  url: string;
  alt: string;
  sortOrder: number;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  nameHi: string;
  brand: string;
  model: string;
  categoryId: number;
  categoryName?: string;
  categoryNameHi?: string;
  categorySlug?: string;
  description: string;
  descriptionHi: string;
  specifications: Record<string, string>;
  sizes: string[];
  colors: string[];
  price: number | null;
  discountedPrice: number | null;
  stockStatus: StockStatus;
  featured: boolean;
  isSample: boolean;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
};

export type GalleryItem = {
  id: number;
  category: string;
  title: string;
  caption: string;
  imageUrl: string;
  sortOrder: number;
  isSample: boolean;
  createdAt: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  description: string;
  imageUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  productsUsed: string[];
  status: "draft" | "published";
  isSample: boolean;
  createdAt: string;
};

export type Review = {
  id: number;
  customerName: string;
  rating: number;
  content: string;
  imageUrl: string;
  productSlug: string;
  verifiedPurchase: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type Enquiry = {
  id: number;
  name: string;
  phone: string;
  email: string;
  productInterest: string;
  message: string;
  status: "new" | "contacted" | "closed";
  createdAt: string;
};

export type Brand = {
  id: number;
  name: string;
  description: string;
  isVerified: boolean;
};

export type Settings = {
  businessName: string;
  tagline: string;
  taglineHi: string;
  heroHeadline: string;
  heroHeadlineHi: string;
  heroSubtitle: string;
  heroSubtitleHi: string;
  heroBannerImage: string;
  offerEnabled: boolean;
  offerTitle: string;
  offerTitleHi: string;
  offerBody: string;
  offerBodyHi: string;
  offerLink: string;
  phone: string;
  secondaryPhone: string;
  whatsapp: string;
  email: string;
  address: string;
  landmark: string;
  mapsUrl: string;
  openingHours: string;
  weeklyClosingDay: string;
  metaTitle: string;
  metaDescription: string;
  aboutTitle: string;
  aboutTitleHi: string;
  aboutBody: string;
  aboutBodyHi: string;
  showSampleDataNotice: boolean;
};

export type OrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "picked_up"
  | "cancelled";

export type OrderItem = {
  id: number;
  productId: number | null;
  productSlug: string;
  productName: string;
  model: string;
  brand: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderHistoryEntry = {
  id: number;
  previousStatus: OrderStatus | null;
  nextStatus: OrderStatus;
  note: string;
  changedBy: string;
  createdAt: string;
};

export type StorePickupOrder = {
  id: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  subtotal: number;
  total: number;
  status: OrderStatus;
  orderType: "store_pickup";
  paymentMethod: "pay_at_shop";
  customerNote: string;
  whatsappOpenedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  history: OrderHistoryEntry[];
};

export type CustomerRecord = {
  id: number;
  name: string;
  phone: string;
  email: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
};
