import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../lib/db/schema";
import { CATEGORIES, MASTERS, REQUESTS, PROMOTIONS, PRICE_LIST } from "../data/mock-data";

const connection = await mysql.createConnection({
  host: process.env.DB_HOST!,
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
});

const db = drizzle(connection, { schema, mode: "default" });

console.log("🌱 Заполняем базу данных...");

// Категории
console.log("→ Категории...");
await db.insert(schema.categories).values(
  CATEGORIES.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    description: c.description,
    priceFrom: c.priceFrom,
    masterCount: c.masterCount,
    color: c.color,
  }))
).onDuplicateKeyUpdate({ set: { name: schema.categories.name } });

// Мастера
console.log("→ Мастера...");
for (const m of MASTERS) {
  await db.insert(schema.masters).values({
    id: m.id,
    name: m.name,
    avatar: m.avatar,
    profession: m.profession,
    city: m.city,
    rating: String(m.rating),
    reviewCount: m.reviewCount,
    completedOrders: m.completedOrders,
    experience: m.experience,
    priceFrom: m.priceFrom,
    status: m.status,
    about: m.about,
    phone: m.phone,
    whatsapp: m.whatsapp,
    plan: m.plan,
    isVerified: m.isVerified,
    isPro: m.isPro,
    isAvailableToday: m.isAvailableToday,
    viewCount: m.viewCount,
    responseTime: m.responseTime,
  }).onDuplicateKeyUpdate({ set: { name: schema.masters.name } });

  // Категории мастера
  if (m.categories.length > 0) {
    await db.delete(schema.masterCategories)
      // @ts-ignore
      .where(({ masterId }) => masterId.eq(m.id));
    await db.insert(schema.masterCategories).values(
      m.categories.map((catId) => ({ masterId: m.id, categoryId: catId }))
    );
  }

  // Районы
  if (m.districts.length > 0) {
    await db.insert(schema.masterDistricts).values(
      m.districts.map((d) => ({ masterId: m.id, district: d }))
    ).onDuplicateKeyUpdate({ set: { district: schema.masterDistricts.district } });
  }

  // Бейджи
  if (m.badges.length > 0) {
    await db.insert(schema.masterBadges).values(
      m.badges.map((b) => ({ masterId: m.id, type: b.type, label: b.label }))
    );
  }

  // Услуги
  if (m.services.length > 0) {
    await db.insert(schema.masterServices).values(
      m.services.map((s) => ({
        masterId: m.id,
        name: s.name,
        priceFrom: s.priceFrom,
        priceTo: s.priceTo ?? null,
        unit: s.unit ?? null,
      }))
    );
  }

  // Фото
  if (m.photos.length > 0) {
    await db.insert(schema.masterPhotos).values(
      m.photos.map((url) => ({ masterId: m.id, url }))
    );
  }

  // Отзывы
  if (m.reviews.length > 0) {
    await db.insert(schema.reviews).values(
      m.reviews.map((r) => ({
        id: `${m.id}_${r.id}`,
        masterId: m.id,
        authorName: r.authorName,
        authorAvatar: r.authorAvatar ?? null,
        rating: r.rating,
        text: r.text,
        orderTitle: r.orderTitle,
      }))
    ).onDuplicateKeyUpdate({ set: { text: schema.reviews.text } });
  }
}

// Заявки
console.log("→ Заявки...");
for (const r of REQUESTS) {
  await db.insert(schema.serviceRequests).values({
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    categoryName: r.categoryName,
    city: r.city,
    district: r.district ?? null,
    urgency: r.urgency,
    deadline: r.deadline,
    budget: r.budget ?? null,
    budgetMax: r.budgetMax ?? null,
    description: r.description,
    status: r.status,
    responseCount: r.responseCount,
    authorName: r.authorName,
  }).onDuplicateKeyUpdate({ set: { title: schema.serviceRequests.title } });

  if (r.responses && r.responses.length > 0) {
    await db.insert(schema.requestResponses).values(
      r.responses.map((resp) => ({
        id: resp.id,
        requestId: r.id,
        masterId: resp.masterId,
        masterName: resp.masterName,
        masterAvatar: resp.masterAvatar,
        masterRating: String(resp.masterRating),
        price: resp.price,
        arrivalTime: resp.arrivalTime,
        comment: resp.comment,
      }))
    ).onDuplicateKeyUpdate({ set: { comment: schema.requestResponses.comment } });
  }
}

// Акции
console.log("→ Акции...");
await db.insert(schema.promotions).values(
  PROMOTIONS.map((p) => ({
    id: p.id,
    title: p.title,
    masterId: p.masterId,
    masterName: p.masterName,
    masterAvatar: p.masterAvatar,
    city: p.city,
    categoryId: p.categoryId,
    categoryName: p.categoryName,
    description: p.description,
    originalPrice: p.originalPrice ?? null,
    discountPrice: p.discountPrice,
    discount: p.discount ?? null,
    validUntil: p.validUntil,
    isUrgent: p.isUrgent ?? false,
  }))
).onDuplicateKeyUpdate({ set: { title: schema.promotions.title } });

// Прайс-лист
console.log("→ Прайс-лист...");
await db.insert(schema.priceItems).values(
  PRICE_LIST.map((p) => ({
    id: p.id,
    service: p.service,
    categoryId: p.categoryId,
    priceFrom: p.priceFrom,
    priceTo: p.priceTo ?? null,
    unit: p.unit ?? null,
    description: p.description ?? null,
  }))
).onDuplicateKeyUpdate({ set: { service: schema.priceItems.service } });

console.log("✅ База данных заполнена!");
await connection.end();
process.exit(0);
