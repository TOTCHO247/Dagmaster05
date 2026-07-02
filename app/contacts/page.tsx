import type { Metadata } from "next";
import ContactsClient from "./ContactsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Контакты — Мастер 05",
  description: "Свяжитесь с командой Dagmaster05. Общие вопросы, поддержка пользователей и мастеров.",
};

export default function ContactsPage() {
  return <ContactsClient />;
}
