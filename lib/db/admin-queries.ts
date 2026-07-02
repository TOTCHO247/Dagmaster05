import { db } from "./index";
import { eq, and, desc, sql, inArray, count } from "drizzle-orm";
import {
  masters, categories, serviceRequests, reviews,
  emailLogs, cities, complaints, banners, siteSettings,
  adminLogs, adminUsers, pages, reviewModerations,
} from "./schema";

// ---------- Dashboard stats ----------

export async function getDashboardStats() {
  try {
    const [
      totalMasters,
      pendingMasters,
      approvedMasters,
      rejectedMasters,
      blockedMasters,
      proMasters,
      totalRequests,
      totalCategories,
      totalEmailLogs,
      newComplaints,
    ] = await Promise.all([
      db.select({ count: count() }).from(masters),
      db.select({ count: count() }).from(masters).where(eq(masters.approvalStatus, "pending_review")),
      db.select({ count: count() }).from(masters).where(eq(masters.approvalStatus, "approved")),
      db.select({ count: count() }).from(masters).where(eq(masters.approvalStatus, "rejected")),
      db.select({ count: count() }).from(masters).where(eq(masters.approvalStatus, "blocked")),
      db.select({ count: count() }).from(masters).where(eq(masters.plan, "pro")),
      db.select({ count: count() }).from(serviceRequests),
      db.select({ count: count() }).from(categories),
      db.select({ count: count() }).from(emailLogs),
      db.select({ count: count() }).from(complaints).where(eq(complaints.status, "new")).catch(() => [{ count: 0 }]),
    ]);

    const recentMasters = await db.select({
      id: masters.id,
      name: masters.name,
      city: masters.city,
      phone: masters.phone,
      approvalStatus: masters.approvalStatus,
      createdAt: masters.createdAt,
    }).from(masters).orderBy(desc(masters.createdAt)).limit(5);

    const recentRequests = await db.select({
      id: serviceRequests.id,
      title: serviceRequests.title,
      categoryName: serviceRequests.categoryName,
      city: serviceRequests.city,
      status: serviceRequests.status,
      createdAt: serviceRequests.createdAt,
    }).from(serviceRequests).orderBy(desc(serviceRequests.createdAt)).limit(5);

    return {
      totalMasters: totalMasters[0]?.count ?? 0,
      pendingMasters: pendingMasters[0]?.count ?? 0,
      approvedMasters: approvedMasters[0]?.count ?? 0,
      rejectedMasters: rejectedMasters[0]?.count ?? 0,
      blockedMasters: blockedMasters[0]?.count ?? 0,
      proMasters: proMasters[0]?.count ?? 0,
      totalRequests: totalRequests[0]?.count ?? 0,
      totalCategories: totalCategories[0]?.count ?? 0,
      totalEmailLogs: totalEmailLogs[0]?.count ?? 0,
      newComplaints: (newComplaints[0]?.count as number) ?? 0,
      recentMasters: recentMasters.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      })),
      recentRequests: recentRequests.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch {
    return getMockDashboardStats();
  }
}

export async function getSidebarCounts() {
  try {
    const [pending, newComp] = await Promise.all([
      db.select({ count: count() }).from(masters).where(eq(masters.approvalStatus, "pending_review")).catch(() => [{ count: 0 }]),
      db.select({ count: count() }).from(complaints).where(eq(complaints.status, "new")).catch(() => [{ count: 0 }]),
    ]);
    return {
      pendingApplications: (pending[0]?.count as number) ?? 0,
      newComplaints: (newComp[0]?.count as number) ?? 0,
      pendingReviews: 0,
    };
  } catch {
    return { pendingApplications: 0, newComplaints: 0, pendingReviews: 0 };
  }
}

// ---------- Cities ----------

export async function getAdminCities() {
  try {
    return await db.select().from(cities).orderBy(cities.name);
  } catch {
    return MOCK_CITIES;
  }
}

export async function upsertCity(data: {
  id?: string;
  name: string;
  slug: string;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}) {
  const id = data.id ?? crypto.randomUUID();
  await db.insert(cities).values({ ...data, id }).onDuplicateKeyUpdate({ set: data });
  return id;
}

export async function deleteCity(id: string) {
  await db.delete(cities).where(eq(cities.id, id));
}

// ---------- Reviews ----------

export async function getAdminReviews() {
  try {
    const allReviews = await db.select({
      id: reviews.id,
      masterId: reviews.masterId,
      authorName: reviews.authorName,
      rating: reviews.rating,
      text: reviews.text,
      orderTitle: reviews.orderTitle,
      createdAt: reviews.createdAt,
    }).from(reviews).orderBy(desc(reviews.createdAt));

    const masterNames = await db.select({ id: masters.id, name: masters.name })
      .from(masters).where(inArray(masters.id, allReviews.map((r) => r.masterId)));

    const nameMap = Object.fromEntries(masterNames.map((m) => [m.id, m.name]));

    const mods = await db.select().from(reviewModerations)
      .where(inArray(reviewModerations.reviewId, allReviews.map((r) => r.id))).catch(() => []);
    const modMap = Object.fromEntries(mods.map((m) => [m.reviewId, m.status]));

    return allReviews.map((r) => ({
      ...r,
      masterName: nameMap[r.masterId] ?? "Неизвестный мастер",
      status: (modMap[r.id] as string | undefined) ?? "published",
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_REVIEWS;
  }
}

export async function setReviewStatus(reviewId: string, status: string) {
  await db.insert(reviewModerations)
    .values({ reviewId, status: status as "pending" | "published" | "hidden" | "rejected" })
    .onDuplicateKeyUpdate({ set: { status: status as "pending" | "published" | "hidden" | "rejected" } });
}

// ---------- Complaints ----------

export async function getAdminComplaints() {
  try {
    return (await db.select().from(complaints).orderBy(desc(complaints.createdAt))).map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_COMPLAINTS;
  }
}

export async function updateComplaintStatus(id: string, status: string, comment?: string) {
  await db.update(complaints)
    .set({ status: status as "new" | "reviewing" | "resolved" | "rejected", adminComment: comment })
    .where(eq(complaints.id, id));
}

// ---------- Email logs ----------

export async function getAdminEmailLogs(limit = 100) {
  try {
    return (await db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(limit)).map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_EMAIL_LOGS;
  }
}

// ---------- Site settings ----------

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(siteSettings);
    return Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function updateSiteSettings(settings: Record<string, string>) {
  const pairs = Object.entries(settings);
  for (const [key, value] of pairs) {
    await db.insert(siteSettings).values({ key, value })
      .onDuplicateKeyUpdate({ set: { value } });
  }
}

// ---------- Admin logs ----------

export async function createAdminLog(data: {
  adminName?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  description?: string;
  level?: "info" | "warning" | "error";
}) {
  await db.insert(adminLogs).values(data).catch(() => {});
}

export async function getAdminLogs(limit = 200) {
  try {
    return (await db.select().from(adminLogs).orderBy(desc(adminLogs.createdAt)).limit(limit)).map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_ADMIN_LOGS;
  }
}

// ---------- Admin users ----------

export async function getAdminUsers() {
  try {
    return (await db.select().from(adminUsers).orderBy(adminUsers.createdAt)).map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_ADMIN_USERS;
  }
}

// ---------- Pages ----------

export async function getAdminPages() {
  try {
    return (await db.select().from(pages).orderBy(pages.title)).map((p) => ({
      ...p,
      updatedAt: p.updatedAt.toISOString(),
    }));
  } catch {
    return MOCK_PAGES;
  }
}

// ---------- Banners ----------

export async function getAdminBanners() {
  try {
    return (await db.select().from(banners).orderBy(desc(banners.createdAt))).map((b) => ({
      ...b,
      startsAt: b.startsAt?.toISOString(),
      endsAt: b.endsAt?.toISOString(),
      createdAt: b.createdAt.toISOString(),
    }));
  } catch {
    return MOCK_BANNERS;
  }
}

// ---------- Mock data fallbacks ----------

const MOCK_CITIES = [
  { id: "1", name: "Дербент", slug: "derbent", isActive: true, seoTitle: null, seoDescription: null, masterCount: 12, requestCount: 8, createdAt: new Date().toISOString() },
  { id: "2", name: "Махачкала", slug: "makhachkala", isActive: true, seoTitle: null, seoDescription: null, masterCount: 34, requestCount: 21, createdAt: new Date().toISOString() },
  { id: "3", name: "Каспийск", slug: "kaspiysk", isActive: true, seoTitle: null, seoDescription: null, masterCount: 9, requestCount: 5, createdAt: new Date().toISOString() },
  { id: "4", name: "Избербаш", slug: "izberbash", isActive: true, seoTitle: null, seoDescription: null, masterCount: 6, requestCount: 3, createdAt: new Date().toISOString() },
  { id: "5", name: "Дагестанские Огни", slug: "dagogni", isActive: true, seoTitle: null, seoDescription: null, masterCount: 4, requestCount: 2, createdAt: new Date().toISOString() },
  { id: "6", name: "Хасавюрт", slug: "khasavyurt", isActive: true, seoTitle: null, seoDescription: null, masterCount: 7, requestCount: 4, createdAt: new Date().toISOString() },
  { id: "7", name: "Кизляр", slug: "kizlyar", isActive: true, seoTitle: null, seoDescription: null, masterCount: 5, requestCount: 3, createdAt: new Date().toISOString() },
  { id: "8", name: "Буйнакск", slug: "buynaksk", isActive: true, seoTitle: null, seoDescription: null, masterCount: 5, requestCount: 2, createdAt: new Date().toISOString() },
  { id: "9", name: "Южно-Сухокумск", slug: "yuzh-sukhokumsk", isActive: false, seoTitle: null, seoDescription: null, masterCount: 2, requestCount: 1, createdAt: new Date().toISOString() },
];

const MOCK_REVIEWS = [
  { id: "r1", masterId: "m1", masterName: "Алибек Исмаилов", authorName: "Рустам К.", rating: 5, text: "Отличная работа, всё сделал быстро и качественно!", orderTitle: "Замена проводки", status: "published", createdAt: new Date().toISOString() },
  { id: "r2", masterId: "m2", masterName: "Магомед Раджабов", authorName: "Зарема А.", rating: 4, text: "Хороший мастер, но немного опоздал.", orderTitle: "Установка розеток", status: "pending", createdAt: new Date().toISOString() },
  { id: "r3", masterId: "m1", masterName: "Алибек Исмаилов", authorName: "Шамиль Т.", rating: 2, text: "Не доволен качеством работы.", orderTitle: "Ремонт освещения", status: "pending", createdAt: new Date().toISOString() },
];

const MOCK_COMPLAINTS = [
  { id: "c1", type: "bad_work", targetId: "m1", targetName: "Алибек Исмаилов", targetType: "master", authorName: "Рустам К.", authorPhone: "+79281112233", description: "Мастер некачественно сделал работу.", status: "new", adminComment: null, createdAt: new Date().toISOString() },
  { id: "c2", type: "fraud", targetId: "m2", targetName: "Магомед Раджабов", targetType: "master", authorName: "Зарема А.", authorPhone: "+79284445566", description: "Взял деньги и не выполнил работу.", status: "reviewing", adminComment: "Связались с мастером, ожидаем ответа.", createdAt: new Date().toISOString() },
];

const MOCK_EMAIL_LOGS = [
  { id: "e1", type: "master_approved", recipient: "master@example.com", sender: "no-reply@dagmaster05.ru", subject: "Ваша заявка одобрена", status: "sent", errorMessage: null, relatedEntityType: "master", relatedEntityId: "m1", createdAt: new Date().toISOString() },
  { id: "e2", type: "new_request", recipient: "support@dagmaster05.ru", sender: "no-reply@dagmaster05.ru", subject: "Новая заявка клиента", status: "sent", errorMessage: null, relatedEntityType: "request", relatedEntityId: "req1", createdAt: new Date().toISOString() },
  { id: "e3", type: "master_rejected", recipient: "bad@email", sender: "no-reply@dagmaster05.ru", subject: "Ваша заявка отклонена", status: "failed", errorMessage: "SMTP connection refused", relatedEntityType: "master", relatedEntityId: "m3", createdAt: new Date().toISOString() },
];

const MOCK_ADMIN_LOGS = [
  { id: 1, adminName: "Администратор", action: "approve_master", targetType: "master", targetId: "m1", description: "Одобрена заявка мастера Алибека Исмаилова", level: "info", createdAt: new Date().toISOString() },
  { id: 2, adminName: "Администратор", action: "reject_master", targetType: "master", targetId: "m2", description: "Отклонена заявка мастера", level: "info", createdAt: new Date().toISOString() },
  { id: 3, adminName: "Администратор", action: "block_master", targetType: "master", targetId: "m3", description: "Мастер заблокирован по жалобе", level: "warning", createdAt: new Date().toISOString() },
];

const MOCK_ADMIN_USERS = [
  { id: "a1", name: "Главный администратор", email: "admin@dagmaster05.ru", role: "super_admin", isActive: true, createdAt: new Date().toISOString() },
  { id: "a2", name: "Модератор", email: "moder@dagmaster05.ru", role: "moderator", isActive: true, createdAt: new Date().toISOString() },
];

const MOCK_PAGES = [
  { id: "p1", slug: "about", title: "О проекте", content: "Мастер 05 — сервис поиска мастеров в Дагестане.", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
  { id: "p2", slug: "contacts", title: "Контакты", content: "Email: info@dagmaster05.ru", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
  { id: "p3", slug: "privacy", title: "Политика конфиденциальности", content: "", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
  { id: "p4", slug: "terms", title: "Пользовательское соглашение", content: "", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
  { id: "p5", slug: "personal-data", title: "Согласие на обработку персональных данных", content: "", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
  { id: "p6", slug: "safety", title: "Правила безопасности", content: "", seoTitle: null, seoDescription: null, isPublished: true, updatedAt: new Date().toISOString() },
];

const MOCK_BANNERS = [
  { id: "b1", name: "Главный баннер", imageUrl: null, title: "Найди мастера за 5 минут", text: "Более 100 проверенных мастеров", link: "/masters", placement: "home", isActive: true, startsAt: null, endsAt: null, impressions: 1240, clicks: 89, createdAt: new Date().toISOString() },
];

const DEFAULT_SITE_SETTINGS: Record<string, string> = {
  siteName: "Мастер 05",
  domain: "dagmaster05.ru",
  description: "Найдите проверенного мастера в Дагестане за пару минут",
  adminWhatsapp: "+79281234567",
  supportPhone: "+79281234567",
  emailInfo: "info@dagmaster05.ru",
  emailSupport: "support@dagmaster05.ru",
  emailNoReply: "no-reply@dagmaster05.ru",
  requireApproval: "true",
  requireReviewModeration: "true",
  whatsappEnabled: "true",
  smtpHost: "",
  smtpPort: "465",
  smtpSecure: "true",
  smtpUser: "",
  smtpPass: "",
};

function getMockDashboardStats() {
  return {
    totalMasters: 47,
    pendingMasters: 3,
    approvedMasters: 38,
    rejectedMasters: 4,
    blockedMasters: 2,
    proMasters: 11,
    totalRequests: 124,
    totalCategories: 17,
    totalEmailLogs: 89,
    newComplaints: 2,
    recentMasters: [
      { id: "m1", name: "Алибек Исмаилов", city: "Дербент", phone: "+79281234567", approvalStatus: "pending_review", createdAt: new Date().toISOString() },
      { id: "m2", name: "Магомед Раджабов", city: "Махачкала", phone: "+79289876543", approvalStatus: "approved", createdAt: new Date().toISOString() },
    ],
    recentRequests: [
      { id: "req1", title: "Замена проводки в квартире", categoryName: "Электрик", city: "Дербент", status: "open", createdAt: new Date().toISOString() },
      { id: "req2", title: "Сборка мебели IKEA", categoryName: "Сборка мебели", city: "Махачкала", status: "in_progress", createdAt: new Date().toISOString() },
    ],
  };
}
