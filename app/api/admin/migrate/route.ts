import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

// Защита: только с валидным admin_token cookie
function isAdmin(req: NextRequest) {
  return req.cookies.get("admin_token")?.value === process.env.ADMIN_TOKEN;
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
  }

  const sql = fs.readFileSync(
    path.join(process.cwd(), "drizzle", "upgrade.sql"),
    "utf-8"
  );

  // Разбиваем по ; (игнорируем пустые и комментарии)
  const statements = sql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST!,
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    database: process.env.DB_NAME!,
    multipleStatements: false,
  });

  const results: { sql: string; ok: boolean; error?: string }[] = [];

  for (const stmt of statements) {
    try {
      await conn.execute(stmt);
      results.push({ sql: stmt.slice(0, 80), ok: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      // Дублирующиеся колонки/индексы — не фатальная ошибка
      const isDuplicate =
        msg.includes("Duplicate column") ||
        msg.includes("already exists") ||
        msg.includes("Duplicate key name");
      results.push({ sql: stmt.slice(0, 80), ok: isDuplicate, error: isDuplicate ? undefined : msg });
    }
  }

  await conn.end();

  const failed = results.filter((r) => !r.ok);
  return NextResponse.json({ results, failed: failed.length });
}
