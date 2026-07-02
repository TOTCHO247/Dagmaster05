import { db } from "./index";
import { eq, inArray, and } from "drizzle-orm";
import {
  masters, masterCategories, masterDistricts, masterBadges,
  masterServices, masterPhotos, reviews,
  categories, serviceRequests, requestResponses, promotions, priceItems,
} from "./schema";
import type { Master, Category, ServiceRequest, Promotion, PriceItem } from "@/types";
import { MASTERS, CATEGORIES, PROMOTIONS, PRICE_LIST } from "@/data/mock-data";

async function assembleMasters(rows: (typeof masters.$inferSelect)[]): Promise<Master[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((m) => m.id);

  const [cats, districts, badges, services, photos, reviewRows] = await Promise.all([
    db.select().from(masterCategories).where(inArray(masterCategories.masterId, ids)),
    db.select().from(masterDistricts).where(inArray(masterDistricts.masterId, ids)),
    db.select().from(masterBadges).where(inArray(masterBadges.masterId, ids)),
    db.select().from(masterServices).where(inArray(masterServices.masterId, ids)),
    db.select().from(masterPhotos).where(inArray(masterPhotos.masterId, ids)),
    db.select().from(reviews).where(inArray(reviews.masterId, ids)),
  ]);

  return rows.map((m) => ({
    id: m.id,
    name: m.name,
    avatar: m.avatar,
    profession: m.profession,
    city: m.city as Master["city"],
    rating: Number(m.rating),
    reviewCount: m.reviewCount,
    completedOrders: m.completedOrders,
    experience: m.experience,
    priceFrom: m.priceFrom,
    priceDescription: m.priceDescription ?? undefined,
    status: m.status,
    approvalStatus: (m.approvalStatus ?? "approved") as Master["approvalStatus"],
    about: m.about ?? "",
    phone: m.phone,
    whatsapp: m.whatsapp,
    plan: m.plan,
    phoneVerified: m.phoneVerified,
    phoneVerifiedAt: m.phoneVerifiedAt?.toISOString(),
    isVerified: m.isVerified,
    isPro: m.isPro,
    isAvailableToday: m.isAvailableToday,
    viewCount: m.viewCount,
    responseTime: m.responseTime,
    whatsappClicked: m.whatsappClicked,
    createdAt: m.createdAt.toISOString(),
    categories: cats.filter((c) => c.masterId === m.id).map((c) => c.categoryId),
    districts: districts.filter((d) => d.masterId === m.id).map((d) => d.district),
    badges: [
      ...badges.filter((b) => b.masterId === m.id).map((b) => ({ type: b.type as Master["badges"][number]["type"], label: b.label })),
      ...(m.phoneVerified ? [{ type: "phoneverified" as const, label: "Телефон подтверждён" }] : []),
    ],
    services: services.filter((s) => s.masterId === m.id).map((s) => ({
      name: s.name,
      priceFrom: s.priceFrom,
      priceTo: s.priceTo ?? undefined,
      unit: s.unit ?? undefined,
    })),
    photos: photos.filter((p) => p.masterId === m.id).map((p) => p.url),
    reviews: reviewRows.filter((r) => r.masterId === m.id).map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorAvatar: r.authorAvatar ?? undefined,
      rating: r.rating,
      text: r.text,
      orderTitle: r.orderTitle,
      date: r.createdAt.toISOString(),
    })),
  }));
}

export async function getMasters(): Promise<Master[]> {
  try {
    const rows = await db.select().from(masters).where(eq(masters.approvalStatus, "approved"));
    return assembleMasters(rows);
  } catch {
    return [];
  }
}

export async function getAllMastersForAdmin(): Promise<Master[]> {
  try {
    const rows = await db.select().from(masters).orderBy(masters.createdAt);
    return assembleMasters(rows);
  } catch {
    return [];
  }
}

export async function getMasterById(id: string): Promise<Master | null> {
  try {
    const rows = await db.select().from(masters).where(eq(masters.id, id)).limit(1);
    if (rows.length === 0) return null;
    const assembled = await assembleMasters(rows);
    return assembled[0] ?? null;
  } catch {
    return null;
  }
}

export async function getMastersByCategoryId(categoryId: string): Promise<Master[]> {
  try {
    const catLinks = await db.select().from(masterCategories)
      .where(eq(masterCategories.categoryId, categoryId));
    if (catLinks.length === 0) return [];
    const ids = catLinks.map((c) => c.masterId);
    const rows = await db.select().from(masters)
      .where(and(inArray(masters.id, ids), eq(masters.approvalStatus, "approved")));
    return assembleMasters(rows);
  } catch {
    return MASTERS.filter((m) => m.categories.includes(categoryId));
  }
}

export async function getMastersByCity(city: string): Promise<Master[]> {
  try {
    const rows = await db.select().from(masters).where(eq(masters.city, city));
    return assembleMasters(rows);
  } catch {
    return MASTERS.filter((m) => m.city === city);
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const rows = await db.select().from(categories);
    return rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      icon: c.icon,
      description: c.description,
      priceFrom: c.priceFrom,
      masterCount: c.masterCount,
      color: c.color,
    }));
  } catch {
    return CATEGORIES;
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const rows = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
    if (rows.length === 0) return null;
    const c = rows[0];
    return { id: c.id, slug: c.slug, name: c.name, icon: c.icon, description: c.description, priceFrom: c.priceFrom, masterCount: c.masterCount, color: c.color };
  } catch {
    return CATEGORIES.find((c) => c.slug === slug) ?? null;
  }
}

async function assembleRequests(rows: (typeof serviceRequests.$inferSelect)[]): Promise<ServiceRequest[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const responseRows = await db.select().from(requestResponses)
    .where(inArray(requestResponses.requestId, ids));

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    categoryName: r.categoryName,
    city: r.city as ServiceRequest["city"],
    district: r.district ?? undefined,
    urgency: r.urgency,
    deadline: r.deadline,
    budget: r.budget ?? undefined,
    budgetMax: r.budgetMax ?? undefined,
    description: r.description,
    status: r.status,
    responseCount: r.responseCount,
    authorName: r.authorName,
    userId: r.userId ?? undefined,
    selectedMasterId: r.selectedMasterId ?? undefined,
    createdAt: r.createdAt.toISOString(),
    responses: responseRows
      .filter((resp) => resp.requestId === r.id)
      .map((resp) => ({
        id: resp.id,
        masterId: resp.masterId,
        masterName: resp.masterName,
        masterAvatar: resp.masterAvatar,
        masterRating: Number(resp.masterRating),
        price: resp.price,
        arrivalTime: resp.arrivalTime,
        comment: resp.comment,
        createdAt: resp.createdAt.toISOString(),
      })),
  }));
}

export async function getRequests(userId?: string): Promise<ServiceRequest[]> {
  try {
    const rows = userId
      ? await db.select().from(serviceRequests).where(eq(serviceRequests.userId, userId))
      : await db.select().from(serviceRequests);
    return assembleRequests(rows);
  } catch {
    return [];
  }
}

export async function getRequestById(id: string): Promise<ServiceRequest | null> {
  try {
    const rows = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id)).limit(1);
    if (rows.length === 0) return null;
    const assembled = await assembleRequests(rows);
    return assembled[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPromotions(): Promise<Promotion[]> {
  try {
    const rows = await db.select().from(promotions);
    return rows.map((p) => ({
      id: p.id,
      title: p.title,
      masterId: p.masterId,
      masterName: p.masterName,
      masterAvatar: p.masterAvatar,
      city: p.city,
      categoryId: p.categoryId,
      categoryName: p.categoryName,
      description: p.description,
      originalPrice: p.originalPrice ?? undefined,
      discountPrice: p.discountPrice,
      discount: p.discount ?? undefined,
      validUntil: p.validUntil,
      isUrgent: p.isUrgent,
    }));
  } catch {
    return PROMOTIONS;
  }
}

export async function getPriceItems(): Promise<PriceItem[]> {
  try {
    const rows = await db.select().from(priceItems);
    return rows.map((p) => ({
      id: p.id,
      service: p.service,
      categoryId: p.categoryId,
      priceFrom: p.priceFrom,
      priceTo: p.priceTo ?? undefined,
      unit: p.unit ?? undefined,
      description: p.description ?? undefined,
    }));
  } catch {
    return PRICE_LIST;
  }
}
