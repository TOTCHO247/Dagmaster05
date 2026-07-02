-- ============================================================
-- UPGRADE MIGRATION — запустить один раз на сервере
-- Добавляет таблицы и колонки, отсутствующие в исходной миграции
-- ============================================================

-- 1. Колонки, которых нет в service_requests
ALTER TABLE `service_requests`
    ADD COLUMN IF NOT EXISTS `user_id` varchar(36) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `selected_master_id` varchar(36) DEFAULT NULL;

-- 2. Колонки, которых нет в masters
ALTER TABLE `masters`
    ADD COLUMN IF NOT EXISTS `price_description` text DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `approval_status` enum('pending_review','approved','rejected','blocked') NOT NULL DEFAULT 'pending_review',
    ADD COLUMN IF NOT EXISTS `phone_verified` boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS `phone_verified_at` timestamp DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `whatsapp_clicked` boolean NOT NULL DEFAULT false;

-- 3. Таблица сообщений чата
CREATE TABLE IF NOT EXISTS `messages` (
    `id` varchar(36) NOT NULL,
    `request_id` varchar(36) NOT NULL,
    `sender_name` varchar(255) NOT NULL,
    `sender_role` enum('customer','master') NOT NULL,
    `message` text NOT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
CREATE INDEX IF NOT EXISTS `idx_msg_request` ON `messages` (`request_id`);

-- 4. Пользователи (регистрация / вход)
CREATE TABLE IF NOT EXISTS `users` (
    `id` varchar(36) NOT NULL,
    `email` varchar(255) NOT NULL,
    `name` varchar(255) NOT NULL,
    `city` varchar(100) DEFAULT NULL,
    `password_hash` varchar(255) NOT NULL,
    `password_salt` varchar(100) NOT NULL,
    `role` enum('customer','master') DEFAULT 'customer',
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `users_id` PRIMARY KEY(`id`),
    CONSTRAINT `users_email_unique` UNIQUE(`email`)
);

-- 5. Верификация e-mail (коды)
CREATE TABLE IF NOT EXISTS `email_verifications` (
    `id` varchar(36) NOT NULL,
    `email` varchar(255) NOT NULL,
    `code` varchar(6) NOT NULL,
    `expires_at` timestamp NOT NULL,
    `used` boolean NOT NULL DEFAULT false,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `email_verifications_id` PRIMARY KEY(`id`)
);

-- 6. Логи email-рассылок
CREATE TABLE IF NOT EXISTS `email_logs` (
    `id` varchar(36) NOT NULL,
    `type` varchar(100) NOT NULL,
    `recipient` varchar(255) NOT NULL,
    `sender` varchar(255) NOT NULL,
    `subject` varchar(500) NOT NULL,
    `status` enum('sent','failed') NOT NULL,
    `error_message` text DEFAULT NULL,
    `related_entity_type` varchar(50) DEFAULT NULL,
    `related_entity_id` varchar(36) DEFAULT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `email_logs_id` PRIMARY KEY(`id`)
);

-- 7. Города (для админки)
CREATE TABLE IF NOT EXISTS `cities` (
    `id` varchar(36) NOT NULL,
    `name` varchar(255) NOT NULL,
    `slug` varchar(100) NOT NULL,
    `is_active` boolean NOT NULL DEFAULT true,
    `seo_title` varchar(500) DEFAULT NULL,
    `seo_description` text DEFAULT NULL,
    `master_count` int NOT NULL DEFAULT 0,
    `request_count` int NOT NULL DEFAULT 0,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `cities_id` PRIMARY KEY(`id`),
    CONSTRAINT `cities_slug_unique` UNIQUE(`slug`)
);

-- 8. Жалобы
CREATE TABLE IF NOT EXISTS `complaints` (
    `id` varchar(36) NOT NULL,
    `type` enum('master','client','fraud','wrong_data','rudeness','bad_work','other') NOT NULL DEFAULT 'other',
    `target_id` varchar(36) DEFAULT NULL,
    `target_name` varchar(255) DEFAULT NULL,
    `target_type` enum('master','client') NOT NULL DEFAULT 'master',
    `author_name` varchar(255) NOT NULL,
    `author_phone` varchar(20) DEFAULT NULL,
    `description` text NOT NULL,
    `status` enum('new','reviewing','resolved','rejected') NOT NULL DEFAULT 'new',
    `admin_comment` text DEFAULT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `complaints_id` PRIMARY KEY(`id`)
);

-- 9. Баннеры/реклама
CREATE TABLE IF NOT EXISTS `banners` (
    `id` varchar(36) NOT NULL,
    `name` varchar(255) NOT NULL,
    `image_url` text DEFAULT NULL,
    `title` varchar(500) DEFAULT NULL,
    `text` text DEFAULT NULL,
    `link` varchar(1000) DEFAULT NULL,
    `placement` enum('home','catalog','category','city','master_profile') NOT NULL DEFAULT 'home',
    `is_active` boolean NOT NULL DEFAULT true,
    `starts_at` timestamp DEFAULT NULL,
    `ends_at` timestamp DEFAULT NULL,
    `impressions` int NOT NULL DEFAULT 0,
    `clicks` int NOT NULL DEFAULT 0,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `banners_id` PRIMARY KEY(`id`)
);

-- 10. Настройки сайта
CREATE TABLE IF NOT EXISTS `site_settings` (
    `id` int AUTO_INCREMENT NOT NULL,
    `key` varchar(100) NOT NULL,
    `value` text DEFAULT NULL,
    CONSTRAINT `site_settings_id` PRIMARY KEY(`id`),
    CONSTRAINT `site_settings_key_unique` UNIQUE(`key`)
);

-- 11. Логи действий администратора
CREATE TABLE IF NOT EXISTS `admin_logs` (
    `id` int AUTO_INCREMENT NOT NULL,
    `admin_name` varchar(255) DEFAULT NULL,
    `action` varchar(255) NOT NULL,
    `target_type` varchar(100) DEFAULT NULL,
    `target_id` varchar(36) DEFAULT NULL,
    `description` text DEFAULT NULL,
    `level` enum('info','warning','error') NOT NULL DEFAULT 'info',
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `admin_logs_id` PRIMARY KEY(`id`)
);

-- 12. Администраторы
CREATE TABLE IF NOT EXISTS `admin_users` (
    `id` varchar(36) NOT NULL,
    `name` varchar(255) NOT NULL,
    `email` varchar(255) NOT NULL,
    `role` enum('super_admin','admin','moderator','support') NOT NULL DEFAULT 'moderator',
    `is_active` boolean NOT NULL DEFAULT true,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
    CONSTRAINT `admin_users_email_unique` UNIQUE(`email`)
);

-- 13. Статические страницы сайта
CREATE TABLE IF NOT EXISTS `pages` (
    `id` varchar(36) NOT NULL,
    `slug` varchar(100) NOT NULL,
    `title` varchar(500) NOT NULL,
    `content` text DEFAULT NULL,
    `seo_title` varchar(500) DEFAULT NULL,
    `seo_description` text DEFAULT NULL,
    `is_published` boolean NOT NULL DEFAULT true,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pages_id` PRIMARY KEY(`id`),
    CONSTRAINT `pages_slug_unique` UNIQUE(`slug`)
);

-- 14. Модерация отзывов
CREATE TABLE IF NOT EXISTS `review_moderations` (
    `id` int AUTO_INCREMENT NOT NULL,
    `review_id` varchar(36) NOT NULL,
    `status` enum('pending','published','hidden','rejected') NOT NULL DEFAULT 'published',
    `admin_comment` text DEFAULT NULL,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `review_moderations_id` PRIMARY KEY(`id`),
    CONSTRAINT `review_moderations_review_fk` FOREIGN KEY (`review_id`) REFERENCES `reviews`(`id`) ON DELETE CASCADE
);
