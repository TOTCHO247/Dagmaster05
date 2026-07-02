import { mysqlTable, varchar, int, text, boolean, decimal, timestamp, mysqlEnum, index } from "drizzle-orm/mysql-core";

export const masters = mysqlTable("masters", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  avatar: text("avatar").notNull().default(""),
  profession: varchar("profession", { length: 255 }).notNull().default(""),
  city: varchar("city", { length: 100 }).notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).notNull().default("0.00"),
  reviewCount: int("review_count").notNull().default(0),
  completedOrders: int("completed_orders").notNull().default(0),
  experience: int("experience").notNull().default(0),
  priceFrom: int("price_from").notNull().default(0),
  priceDescription: text("price_description"),
  status: mysqlEnum("status", ["available", "busy", "urgent"]).notNull().default("available"),
  approvalStatus: mysqlEnum("approval_status", ["pending_review", "approved", "rejected", "blocked"]).notNull().default("pending_review"),
  about: text("about"),
  phone: varchar("phone", { length: 20 }).notNull().default(""),
  whatsapp: varchar("whatsapp", { length: 20 }).notNull().default(""),
  plan: mysqlEnum("plan", ["free", "start", "pro", "top"]).notNull().default("free"),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  phoneVerifiedAt: timestamp("phone_verified_at"),
  isVerified: boolean("is_verified").notNull().default(false),
  isPro: boolean("is_pro").notNull().default(false),
  isAvailableToday: boolean("is_available_today").notNull().default(false),
  viewCount: int("view_count").notNull().default(0),
  responseTime: varchar("response_time", { length: 50 }).notNull().default(""),
  whatsappClicked: boolean("whatsapp_clicked").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("idx_city").on(t.city),
  index("idx_status").on(t.status),
  index("idx_plan").on(t.plan),
  index("idx_approval_status").on(t.approvalStatus),
]);

export const masterCategories = mysqlTable("master_categories", {
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  categoryId: varchar("category_id", { length: 36 }).notNull(),
});

export const masterDistricts = mysqlTable("master_districts", {
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  district: varchar("district", { length: 255 }).notNull(),
});

export const masterBadges = mysqlTable("master_badges", {
  id: int("id").primaryKey().autoincrement(),
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["verified", "pro", "available", "topmaster", "phoneverified", "docverified"]).notNull(),
  label: varchar("label", { length: 100 }).notNull(),
});

export const masterServices = mysqlTable("master_services", {
  id: int("id").primaryKey().autoincrement(),
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  priceFrom: int("price_from").notNull(),
  priceTo: int("price_to"),
  unit: varchar("unit", { length: 50 }),
});

export const masterPhotos = mysqlTable("master_photos", {
  id: int("id").primaryKey().autoincrement(),
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
});

export const reviews = mysqlTable("reviews", {
  id: varchar("id", { length: 36 }).primaryKey(),
  masterId: varchar("master_id", { length: 36 }).notNull().references(() => masters.id, { onDelete: "cascade" }),
  authorName: varchar("author_name", { length: 255 }).notNull(),
  authorAvatar: text("author_avatar"),
  rating: int("rating").notNull(),
  text: text("text").notNull(),
  orderTitle: varchar("order_title", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const categories = mysqlTable("categories", {
  id: varchar("id", { length: 36 }).primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  description: text("description").notNull(),
  priceFrom: int("price_from").notNull().default(0),
  masterCount: int("master_count").notNull().default(0),
  color: varchar("color", { length: 100 }).notNull().default(""),
});

export const serviceRequests = mysqlTable("service_requests", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  categoryId: varchar("category_id", { length: 36 }).notNull(),
  categoryName: varchar("category_name", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  district: varchar("district", { length: 255 }),
  urgency: mysqlEnum("urgency", ["normal", "urgent"]).notNull().default("normal"),
  deadline: varchar("deadline", { length: 50 }).notNull(),
  budget: int("budget"),
  budgetMax: int("budget_max"),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["open", "in_progress", "completed", "cancelled"]).notNull().default("open"),
  responseCount: int("response_count").notNull().default(0),
  authorName: varchar("author_name", { length: 255 }).notNull(),
  userId: varchar("user_id", { length: 36 }),
  selectedMasterId: varchar("selected_master_id", { length: 36 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("idx_city").on(t.city),
  index("idx_status").on(t.status),
  index("idx_category").on(t.categoryId),
]);

export const requestPhotos = mysqlTable("request_photos", {
  id: int("id").primaryKey().autoincrement(),
  requestId: varchar("request_id", { length: 36 }).notNull().references(() => serviceRequests.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
});

export const requestResponses = mysqlTable("request_responses", {
  id: varchar("id", { length: 36 }).primaryKey(),
  requestId: varchar("request_id", { length: 36 }).notNull().references(() => serviceRequests.id, { onDelete: "cascade" }),
  masterId: varchar("master_id", { length: 36 }).notNull(),
  masterName: varchar("master_name", { length: 255 }).notNull(),
  masterAvatar: text("master_avatar").notNull(),
  masterRating: decimal("master_rating", { precision: 3, scale: 2 }).notNull(),
  price: int("price").notNull(),
  arrivalTime: varchar("arrival_time", { length: 100 }).notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const promotions = mysqlTable("promotions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  masterId: varchar("master_id", { length: 36 }).notNull(),
  masterName: varchar("master_name", { length: 255 }).notNull(),
  masterAvatar: text("master_avatar").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  categoryId: varchar("category_id", { length: 36 }).notNull(),
  categoryName: varchar("category_name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  originalPrice: int("original_price"),
  discountPrice: int("discount_price").notNull(),
  discount: int("discount"),
  validUntil: varchar("valid_until", { length: 50 }).notNull(),
  isUrgent: boolean("is_urgent").notNull().default(false),
});

export const emailLogs = mysqlTable("email_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  type: varchar("type", { length: 100 }).notNull(),
  recipient: varchar("recipient", { length: 255 }).notNull(),
  sender: varchar("sender", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  status: mysqlEnum("status", ["sent", "failed"]).notNull(),
  errorMessage: text("error_message"),
  relatedEntityType: varchar("related_entity_type", { length: 50 }),
  relatedEntityId: varchar("related_entity_id", { length: 36 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const priceItems = mysqlTable("price_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  service: varchar("service", { length: 255 }).notNull(),
  categoryId: varchar("category_id", { length: 36 }).notNull(),
  priceFrom: int("price_from").notNull(),
  priceTo: int("price_to"),
  unit: varchar("unit", { length: 50 }),
  description: text("description"),
});

// ---------- New tables added for full admin panel ----------

export const cities = mysqlTable("cities", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
  seoTitle: varchar("seo_title", { length: 500 }),
  seoDescription: text("seo_description"),
  masterCount: int("master_count").notNull().default(0),
  requestCount: int("request_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const complaints = mysqlTable("complaints", {
  id: varchar("id", { length: 36 }).primaryKey(),
  type: mysqlEnum("type", ["master", "client", "fraud", "wrong_data", "rudeness", "bad_work", "other"]).notNull().default("other"),
  targetId: varchar("target_id", { length: 36 }),
  targetName: varchar("target_name", { length: 255 }),
  targetType: mysqlEnum("target_type", ["master", "client"]).notNull().default("master"),
  authorName: varchar("author_name", { length: 255 }).notNull(),
  authorPhone: varchar("author_phone", { length: 20 }),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["new", "reviewing", "resolved", "rejected"]).notNull().default("new"),
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const banners = mysqlTable("banners", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  imageUrl: text("image_url"),
  title: varchar("title", { length: 500 }),
  text: text("text"),
  link: varchar("link", { length: 1000 }),
  placement: mysqlEnum("placement", ["home", "catalog", "category", "city", "master_profile"]).notNull().default("home"),
  isActive: boolean("is_active").notNull().default(true),
  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  impressions: int("impressions").notNull().default(0),
  clicks: int("clicks").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const siteSettings = mysqlTable("site_settings", {
  id: int("id").primaryKey().autoincrement(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
});

export const adminLogs = mysqlTable("admin_logs", {
  id: int("id").primaryKey().autoincrement(),
  adminName: varchar("admin_name", { length: 255 }),
  action: varchar("action", { length: 255 }).notNull(),
  targetType: varchar("target_type", { length: 100 }),
  targetId: varchar("target_id", { length: 36 }),
  description: text("description"),
  level: mysqlEnum("level", ["info", "warning", "error"]).notNull().default("info"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminUsers = mysqlTable("admin_users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  role: mysqlEnum("role", ["super_admin", "admin", "moderator", "support"]).notNull().default("moderator"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const pages = mysqlTable("pages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content"),
  seoTitle: varchar("seo_title", { length: 500 }),
  seoDescription: text("seo_description"),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  passwordSalt: varchar("password_salt", { length: 100 }).notNull(),
  role: mysqlEnum("role", ["customer", "master"]).default("customer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const emailVerifications = mysqlTable("email_verifications", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: varchar("email", { length: 255 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviewModerations = mysqlTable("review_moderations", {
  id: int("id").primaryKey().autoincrement(),
  reviewId: varchar("review_id", { length: 36 }).notNull().references(() => reviews.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["pending", "published", "hidden", "rejected"]).notNull().default("published"),
  adminComment: text("admin_comment"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const messages = mysqlTable("messages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  requestId: varchar("request_id", { length: 36 }).notNull(),
  senderName: varchar("sender_name", { length: 255 }).notNull(),
  senderRole: mysqlEnum("sender_role", ["customer", "master"]).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("idx_msg_request").on(t.requestId),
]);
