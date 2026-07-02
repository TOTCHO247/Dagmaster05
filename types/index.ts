export type City = string;

export type MasterStatus = "available" | "busy" | "urgent";
export type RequestStatus = "open" | "in_progress" | "completed" | "cancelled";
export type RequestUrgency = "normal" | "urgent";
export type PlanType = "free" | "start" | "pro" | "top";

export type ApprovalStatus = "pending_review" | "approved" | "rejected" | "blocked";

export interface Master {
  id: string;
  name: string;
  avatar: string;
  profession: string;
  categories: string[];
  city: City;
  districts: string[];
  rating: number;
  reviewCount: number;
  completedOrders: number;
  experience: number;
  priceFrom: number;
  priceDescription?: string;
  status: MasterStatus;
  approvalStatus?: ApprovalStatus;
  badges: MasterBadge[];
  about: string;
  phone: string;
  whatsapp: string;
  photos: string[];
  services: MasterService[];
  reviews: Review[];
  plan: PlanType;
  phoneVerified?: boolean;
  phoneVerifiedAt?: string;
  isVerified: boolean;
  isPro: boolean;
  isAvailableToday: boolean;
  createdAt: string;
  viewCount: number;
  responseTime: string;
  whatsappClicked?: boolean;
}

export interface MasterBadge {
  type: "verified" | "pro" | "available" | "topmaster" | "phoneverified" | "docverified";
  label: string;
}

export interface MasterService {
  name: string;
  priceFrom: number;
  priceTo?: number;
  unit?: string;
}

export interface Review {
  id: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  text: string;
  date: string;
  orderTitle: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string;
  priceFrom: number;
  masterCount: number;
  color: string;
}

export interface ChatMessage {
  id: string;
  requestId: string;
  senderName: string;
  senderRole: "customer" | "master";
  message: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  userId?: string;
  selectedMasterId?: string;
  title: string;
  categoryId: string;
  categoryName: string;
  city: City;
  district?: string;
  urgency: RequestUrgency;
  deadline: string;
  budget?: number;
  budgetMax?: number;
  description: string;
  photos?: string[];
  status: RequestStatus;
  responseCount: number;
  authorName: string;
  createdAt: string;
  responses?: RequestResponse[];
}

export interface RequestResponse {
  id: string;
  masterId: string;
  masterName: string;
  masterAvatar: string;
  masterRating: number;
  price: number;
  arrivalTime: string;
  comment: string;
  createdAt: string;
}

export interface Promotion {
  id: string;
  title: string;
  masterId: string;
  masterName: string;
  masterAvatar: string;
  city: City;
  categoryId: string;
  categoryName: string;
  description: string;
  originalPrice?: number;
  discountPrice: number;
  discount?: number;
  validUntil: string;
  isUrgent?: boolean;
}

export interface PriceItem {
  id: string;
  service: string;
  categoryId: string;
  priceFrom: number;
  priceTo?: number;
  unit?: string;
  description?: string;
}

export interface Plan {
  id: PlanType;
  name: string;
  price: number;
  period: string;
  responses: number;
  features: string[];
  isPopular?: boolean;
  color: string;
}
