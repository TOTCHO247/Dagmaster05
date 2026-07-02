import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { masters, masterCategories, masterDistricts, masterPhotos, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";
import {
  mailMasterApplicationReceived,
  mailAdminNewMasterApplication,
} from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name, phone, whatsapp, city, email, password,
      categoryIds, categoryNames, experience, about,
      priceFrom, priceDescription, districts, photoUrls,
    } = body;

    if (!name?.trim() || !phone?.trim() || !city || !categoryIds?.length || !about?.trim() || !email?.trim() || !password?.trim()) {
      return NextResponse.json({ error: "Заполните все обязательные поля" }, { status: 400 });
    }

    const id = crypto.randomUUID();

    await db.insert(masters).values({
      id,
      name: name.trim(),
      phone: phone.trim(),
      whatsapp: (whatsapp ?? phone).trim().replace(/\D/g, ""),
      city,
      experience: Number(experience) || 0,
      about: about.trim(),
      priceFrom: Number(priceFrom) || 0,
      priceDescription: priceDescription?.trim() || null,
      approvalStatus: "pending_review",
      avatar: "",
      profession: "",
    });

    if (categoryIds.length > 0) {
      await db.insert(masterCategories).values(
        (categoryIds as string[]).map((catId) => ({ masterId: id, categoryId: catId }))
      );
    }

    if (districts?.trim()) {
      const districtList = (districts as string).split(",").map((d: string) => d.trim()).filter(Boolean);
      if (districtList.length > 0) {
        await db.insert(masterDistricts).values(districtList.map((d: string) => ({ masterId: id, district: d })));
      }
    }

    if (Array.isArray(photoUrls) && photoUrls.length > 0) {
      await db.insert(masterPhotos).values(
        (photoUrls as string[]).filter(Boolean).map((url) => ({ masterId: id, url }))
      );
    }

    // Create user account if email+password provided
    let userCreated = false;
    if (email?.trim() && password?.trim() && password.length >= 6) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await db.select({ id: users.id }).from(users)
        .where(eq(users.email, normalizedEmail)).limit(1);
      if (existing.length === 0) {
        const { hash, salt } = hashPassword(password);
        await db.insert(users).values({
          id: crypto.randomUUID(),
          email: normalizedEmail,
          name: name.trim(),
          city: city || null,
          role: "master",
          passwordHash: hash,
          passwordSalt: salt,
        });
        userCreated = true;
      }
    }

    const masterEmail: string | undefined = email?.trim() || undefined;
    const cats: string[] = Array.isArray(categoryNames) ? categoryNames : [];

    Promise.all([
      mailMasterApplicationReceived({ masterEmail, masterName: name.trim() }),
      mailAdminNewMasterApplication({
        id,
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp?.trim(),
        city,
        categories: cats,
        experience: Number(experience) || undefined,
      }),
    ]).catch((err) => console.error("[apply] mail error:", err));

    return NextResponse.json({ id, success: true, userCreated });
  } catch (err) {
    console.error("[apply]", err);
    return NextResponse.json({ error: "Ошибка сервера. Попробуйте ещё раз." }, { status: 500 });
  }
}
