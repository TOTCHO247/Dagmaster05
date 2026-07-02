import nodemailer from "nodemailer";

// ─── SMTP transport ───────────────────────────────────────────────────────────
function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secure = process.env.SMTP_SECURE !== "false";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

// ─── Addresses ───────────────────────────────────────────────────────────────
const FROM = {
  noreply: process.env.MAIL_FROM_NOREPLY ?? "Dagmaster05 <no-reply@dagmaster05.ru>",
  support:  process.env.MAIL_FROM_SUPPORT  ?? "Поддержка Dagmaster05 <support@dagmaster05.ru>",
  info:     process.env.MAIL_FROM_INFO     ?? "Dagmaster05 <info@dagmaster05.ru>",
};

const EMAILS = {
  noreply: process.env.NOREPLY_EMAIL  ?? "no-reply@dagmaster05.ru",
  support:  process.env.SUPPORT_EMAIL  ?? "support@dagmaster05.ru",
  info:     process.env.INFO_EMAIL     ?? "info@dagmaster05.ru",
  admin:    process.env.ADMIN_NOTIFY_EMAIL ?? "support@dagmaster05.ru",
};

export { EMAILS };

// ─── Disclaimer appended to every noreply letter ─────────────────────────────
const NOREPLY_DISCLAIMER = `
<p style="margin:24px 0 0;padding:16px;background:#f8fafc;border-radius:8px;font-size:13px;color:#64748b;line-height:1.6;">
  Это автоматическое письмо. Пожалуйста, не отвечайте на него.<br>
  Если нужна помощь, напишите на <a href="mailto:support@dagmaster05.ru" style="color:#059669;">support@dagmaster05.ru</a>
</p>`;

// ─── Base HTML wrapper ────────────────────────────────────────────────────────
function wrap(body: string): string {
  return `<!DOCTYPE html>
<html lang="ru">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;">
        <!-- Header -->
        <tr><td style="background:#059669;border-radius:12px 12px 0 0;padding:20px 28px;">
          <span style="font-size:20px;font-weight:900;color:#fff;letter-spacing:-0.5px;">Мастер 05</span>
          <span style="font-size:13px;color:#a7f3d0;margin-left:12px;">dagmaster05.ru</span>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#fff;border-radius:0 0 12px 12px;padding:28px;border:1px solid #e2e8f0;border-top:none;">
          ${body}
        </td></tr>
        <!-- Footer -->
        <tr><td style="padding:16px 0;text-align:center;">
          <p style="margin:0;font-size:12px;color:#94a3b8;">
            © 2025 Мастер 05 · <a href="https://dagmaster05.ru" style="color:#059669;text-decoration:none;">dagmaster05.ru</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ─── Core send function ───────────────────────────────────────────────────────
interface MailOptions {
  from: string;
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

async function sendMail(opts: MailOptions): Promise<{ ok: boolean; error?: string }> {
  const transport = createTransport();
  if (!transport) {
    console.log(`[mail] SMTP not configured — skipping email to ${opts.to} "${opts.subject}"`);
    return { ok: true };
  }

  try {
    await transport.sendMail(opts);
    console.log(`[mail] ✓ sent to ${opts.to} "${opts.subject}"`);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[mail] ✗ failed to ${opts.to} "${opts.subject}": ${msg}`);
    return { ok: false, error: msg };
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Автоматическое системное письмо от no-reply */
export async function sendSystemEmail(to: string, subject: string, bodyHtml: string) {
  return sendMail({
    from: FROM.noreply,
    to,
    subject,
    html: wrap(bodyHtml + NOREPLY_DISCLAIMER),
  });
}

/** Письмо поддержки — пользователь может ответить */
export async function sendSupportEmail(to: string, subject: string, bodyHtml: string) {
  return sendMail({
    from: FROM.support,
    to,
    subject,
    html: wrap(bodyHtml),
    replyTo: EMAILS.support,
  });
}

/** Публичная почта info@ */
export async function sendInfoEmail(to: string, subject: string, bodyHtml: string) {
  return sendMail({
    from: FROM.info,
    to,
    subject,
    html: wrap(bodyHtml),
    replyTo: EMAILS.info,
  });
}

/** Уведомление администратору */
export async function sendAdminNotification(subject: string, bodyHtml: string) {
  return sendMail({
    from: FROM.noreply,
    to: EMAILS.admin,
    subject,
    html: wrap(bodyHtml),
  });
}

// ─── Сценарии ─────────────────────────────────────────────────────────────────

/** Сценарий 1: мастер отправил заявку */
export async function mailMasterApplicationReceived(opts: {
  masterEmail?: string;
  masterName: string;
}) {
  if (!opts.masterEmail) return;
  await sendSystemEmail(
    opts.masterEmail,
    "Заявка мастера получена — Dagmaster05",
    `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#0f172a;">Здравствуйте, ${opts.masterName}!</h2>
    <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
      Мы получили вашу анкету мастера на Dagmaster05.
    </p>
    <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
      Администратор проверит данные и свяжется с вами. После одобрения ваш профиль появится в каталоге мастеров.
    </p>`,
  );
}

/** Сценарий 2: администратору — новая заявка мастера */
export async function mailAdminNewMasterApplication(opts: {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  city: string;
  categories: string[];
  experience?: number;
}) {
  const waLink = opts.whatsapp
    ? `<a href="https://wa.me/${opts.whatsapp.replace(/\D/g, "")}" style="color:#059669;">WhatsApp</a>`
    : "—";

  await sendAdminNotification(
    "Новая заявка мастера на проверку — Dagmaster05",
    `<h2 style="margin:0 0 16px;font-size:18px;font-weight:800;color:#0f172a;">Новая заявка мастера</h2>
    ${row("ID заявки", `<code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:13px;">#${opts.id.slice(0, 8)}</code>`)}
    ${row("Имя", opts.name)}
    ${row("Телефон", opts.phone)}
    ${row("WhatsApp", waLink)}
    ${row("Город", opts.city)}
    ${row("Категории", opts.categories.join(", ") || "—")}
    ${row("Опыт", opts.experience ? `${opts.experience} лет` : "—")}
    <div style="margin-top:20px;">
      <a href="https://dagmaster05.ru/admin" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Открыть админку</a>
    </div>`,
  );
}

/** Сценарий 3: профиль мастера одобрен */
export async function mailMasterApproved(opts: {
  masterEmail?: string;
  masterName: string;
  masterId: string;
}) {
  if (!opts.masterEmail) return;
  await sendSystemEmail(
    opts.masterEmail,
    "Ваш профиль мастера одобрен — Dagmaster05",
    `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#059669;">🎉 Профиль одобрен!</h2>
    <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
      Здравствуйте, ${opts.masterName}!
    </p>
    <p style="color:#475569;line-height:1.7;margin:0 0 16px;">
      Ваш профиль мастера на Dagmaster05 одобрен. Теперь он отображается в каталоге мастеров и доступен заказчикам.
    </p>
    <a href="https://dagmaster05.ru/masters/${opts.masterId}" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Посмотреть профиль</a>
    <p style="color:#64748b;font-size:14px;margin:16px 0 0;">
      Если нужна помощь, напишите на <a href="mailto:support@dagmaster05.ru" style="color:#059669;">support@dagmaster05.ru</a>
    </p>`,
  );
}

/** Сценарий 4: профиль мастера отклонён */
export async function mailMasterRejected(opts: {
  masterEmail?: string;
  masterName: string;
}) {
  if (!opts.masterEmail) return;
  await sendSupportEmail(
    opts.masterEmail,
    "По вашей анкете мастера — Dagmaster05",
    `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#0f172a;">Здравствуйте, ${opts.masterName}!</h2>
    <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
      Ваша анкета мастера пока не была опубликована. Возможно, нужно уточнить данные или дополнить профиль.
    </p>
    <p style="color:#475569;line-height:1.7;margin:0 0 16px;">
      Свяжитесь с поддержкой — мы поможем разобраться и доработать анкету:
    </p>
    <a href="mailto:support@dagmaster05.ru" style="display:inline-block;background:#0f172a;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">support@dagmaster05.ru</a>`,
  );
}

/** Сценарий 5: заказчик создал заявку */
export async function mailCustomerRequestCreated(opts: {
  customerEmail?: string;
  customerName: string;
  requestTitle: string;
  requestId: string;
}) {
  if (!opts.customerEmail) return;
  await sendSystemEmail(
    opts.customerEmail,
    "Заявка создана — Dagmaster05",
    `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#0f172a;">Здравствуйте, ${opts.customerName}!</h2>
    <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
      Ваша заявка <strong>«${opts.requestTitle}»</strong> создана и уже видна мастерам.
    </p>
    <p style="color:#475569;line-height:1.7;margin:0 0 16px;">
      Мастера смогут откликнуться — как только появятся предложения, вы получите уведомление.
    </p>
    <a href="https://dagmaster05.ru/requests/${opts.requestId}" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Смотреть заявку</a>`,
  );
}

/** Сценарий 6: администратору — новая заявка заказчика */
export async function mailAdminNewRequest(opts: {
  id: string;
  authorName: string;
  phone?: string;
  whatsapp?: string;
  city: string;
  categoryName: string;
  description: string;
  budget?: number;
  urgency: string;
}) {
  const urgencyLabel = opts.urgency === "urgent" ? "⚡ Срочно" : "Обычная";
  const waLink = opts.whatsapp
    ? `<a href="https://wa.me/${opts.whatsapp.replace(/\D/g, "")}" style="color:#059669;">WhatsApp</a>`
    : "—";

  await sendAdminNotification(
    `Новая заявка заказчика — Dagmaster05`,
    `<h2 style="margin:0 0 16px;font-size:18px;font-weight:800;color:#0f172a;">Новая заявка заказчика</h2>
    ${row("ID", `<code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:13px;">#${opts.id.slice(0, 8)}</code>`)}
    ${row("Заказчик", opts.authorName)}
    ${row("Телефон", opts.phone ?? "—")}
    ${row("WhatsApp", waLink)}
    ${row("Город", opts.city)}
    ${row("Категория", opts.categoryName)}
    ${row("Срочность", urgencyLabel)}
    ${opts.budget ? row("Бюджет", `${opts.budget} ₽`) : ""}
    <div style="margin:16px 0;padding:12px;background:#f8fafc;border-radius:8px;border-left:3px solid #059669;">
      <p style="margin:0;font-size:13px;color:#475569;font-weight:600;">Описание:</p>
      <p style="margin:6px 0 0;font-size:14px;color:#0f172a;line-height:1.6;">${opts.description}</p>
    </div>
    <a href="https://dagmaster05.ru/admin" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Открыть админку</a>`,
  );
}

/** Сценарий 7: обращение через форму поддержки */
export async function mailSupportRequest(opts: {
  name: string;
  phone?: string;
  email?: string;
  topic: string;
  message: string;
}) {
  const now = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });

  await sendMail({
    from: FROM.noreply,
    to: EMAILS.support,
    subject: `Обращение: ${opts.topic}`,
    html: wrap(
      `<h2 style="margin:0 0 16px;font-size:18px;font-weight:800;color:#0f172a;">Новое обращение в поддержку</h2>
      ${row("Имя", opts.name)}
      ${row("Телефон", opts.phone ?? "—")}
      ${row("Email", opts.email ?? "—")}
      ${row("Тема", opts.topic)}
      ${row("Дата", now)}
      <div style="margin:16px 0;padding:12px;background:#f8fafc;border-radius:8px;border-left:3px solid #059669;">
        <p style="margin:0;font-size:13px;color:#475569;font-weight:600;">Сообщение:</p>
        <p style="margin:6px 0 0;font-size:14px;color:#0f172a;line-height:1.6;">${opts.message}</p>
      </div>`
    ),
    replyTo: opts.email ?? EMAILS.support,
  });

  if (opts.email) {
    await sendSystemEmail(
      opts.email,
      "Мы получили ваше обращение — Dagmaster05",
      `<h2 style="margin:0 0 16px;font-size:20px;font-weight:800;color:#0f172a;">Здравствуйте, ${opts.name}!</h2>
      <p style="color:#475569;line-height:1.7;margin:0 0 12px;">
        Мы получили ваше обращение по теме <strong>«${opts.topic}»</strong>.
      </p>
      <p style="color:#475569;line-height:1.7;margin:0;">
        Поддержка Dagmaster05 свяжется с вами в ближайшее время.
      </p>`,
    );
  }
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function row(label: string, value: string): string {
  return `<div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px;">
    <span style="color:#64748b;min-width:110px;flex-shrink:0;">${label}:</span>
    <span style="color:#0f172a;font-weight:500;">${value}</span>
  </div>`;
}
