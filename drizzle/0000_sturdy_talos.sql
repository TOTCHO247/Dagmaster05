CREATE TABLE `categories` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`icon` varchar(50) NOT NULL,
	`description` text NOT NULL,
	`price_from` int NOT NULL DEFAULT 0,
	`master_count` int NOT NULL DEFAULT 0,
	`color` varchar(100) NOT NULL DEFAULT '',
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `master_badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`type` enum('verified','pro','available','topmaster','phoneverified','docverified') NOT NULL,
	`label` varchar(100) NOT NULL,
	CONSTRAINT `master_badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `master_categories` (
	`master_id` varchar(36) NOT NULL,
	`category_id` varchar(36) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `master_districts` (
	`master_id` varchar(36) NOT NULL,
	`district` varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `master_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`url` text NOT NULL,
	CONSTRAINT `master_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `master_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`price_from` int NOT NULL,
	`price_to` int,
	`unit` varchar(50),
	CONSTRAINT `master_services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masters` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`avatar` text NOT NULL,
	`profession` varchar(255) NOT NULL,
	`city` varchar(100) NOT NULL,
	`rating` decimal(3,2) NOT NULL DEFAULT '0.00',
	`review_count` int NOT NULL DEFAULT 0,
	`completed_orders` int NOT NULL DEFAULT 0,
	`experience` int NOT NULL DEFAULT 0,
	`price_from` int NOT NULL DEFAULT 0,
	`status` enum('available','busy','urgent') NOT NULL DEFAULT 'available',
	`about` text NOT NULL DEFAULT (''),
	`phone` varchar(20) NOT NULL DEFAULT '',
	`whatsapp` varchar(20) NOT NULL DEFAULT '',
	`plan` enum('free','start','pro','top') NOT NULL DEFAULT 'free',
	`is_verified` boolean NOT NULL DEFAULT false,
	`is_pro` boolean NOT NULL DEFAULT false,
	`is_available_today` boolean NOT NULL DEFAULT false,
	`view_count` int NOT NULL DEFAULT 0,
	`response_time` varchar(50) NOT NULL DEFAULT '',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `price_items` (
	`id` varchar(36) NOT NULL,
	`service` varchar(255) NOT NULL,
	`category_id` varchar(36) NOT NULL,
	`price_from` int NOT NULL,
	`price_to` int,
	`unit` varchar(50),
	`description` text,
	CONSTRAINT `price_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promotions` (
	`id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`master_name` varchar(255) NOT NULL,
	`master_avatar` text NOT NULL,
	`city` varchar(100) NOT NULL,
	`category_id` varchar(36) NOT NULL,
	`category_name` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`original_price` int,
	`discount_price` int NOT NULL,
	`discount` int,
	`valid_until` varchar(50) NOT NULL,
	`is_urgent` boolean NOT NULL DEFAULT false,
	CONSTRAINT `promotions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `request_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`request_id` varchar(36) NOT NULL,
	`url` text NOT NULL,
	CONSTRAINT `request_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `request_responses` (
	`id` varchar(36) NOT NULL,
	`request_id` varchar(36) NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`master_name` varchar(255) NOT NULL,
	`master_avatar` text NOT NULL,
	`master_rating` decimal(3,2) NOT NULL,
	`price` int NOT NULL,
	`arrival_time` varchar(100) NOT NULL,
	`comment` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `request_responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` varchar(36) NOT NULL,
	`master_id` varchar(36) NOT NULL,
	`author_name` varchar(255) NOT NULL,
	`author_avatar` text,
	`rating` int NOT NULL,
	`text` text NOT NULL,
	`order_title` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_requests` (
	`id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`category_id` varchar(36) NOT NULL,
	`category_name` varchar(255) NOT NULL,
	`city` varchar(100) NOT NULL,
	`district` varchar(255),
	`urgency` enum('normal','urgent') NOT NULL DEFAULT 'normal',
	`deadline` varchar(50) NOT NULL,
	`budget` int,
	`budget_max` int,
	`description` text NOT NULL,
	`status` enum('open','in_progress','completed','cancelled') NOT NULL DEFAULT 'open',
	`response_count` int NOT NULL DEFAULT 0,
	`author_name` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `service_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `master_badges` ADD CONSTRAINT `master_badges_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `master_categories` ADD CONSTRAINT `master_categories_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `master_districts` ADD CONSTRAINT `master_districts_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `master_photos` ADD CONSTRAINT `master_photos_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `master_services` ADD CONSTRAINT `master_services_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `request_photos` ADD CONSTRAINT `request_photos_request_id_service_requests_id_fk` FOREIGN KEY (`request_id`) REFERENCES `service_requests`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `request_responses` ADD CONSTRAINT `request_responses_request_id_service_requests_id_fk` FOREIGN KEY (`request_id`) REFERENCES `service_requests`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_master_id_masters_id_fk` FOREIGN KEY (`master_id`) REFERENCES `masters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_city` ON `masters` (`city`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `masters` (`status`);--> statement-breakpoint
CREATE INDEX `idx_plan` ON `masters` (`plan`);--> statement-breakpoint
CREATE INDEX `idx_city` ON `service_requests` (`city`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `service_requests` (`status`);--> statement-breakpoint
CREATE INDEX `idx_category` ON `service_requests` (`category_id`);