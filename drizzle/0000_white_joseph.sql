CREATE TABLE `areas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`branch_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `areas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `attendance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`employee_id` int NOT NULL,
	`date` timestamp NOT NULL,
	`check_in` timestamp,
	`check_out` timestamp,
	`status` enum('present','absent','late','leave') NOT NULL,
	`notes` text,
	CONSTRAINT `attendance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int,
	`user_id` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`entity_type` varchar(100),
	`entity_id` int,
	`details` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `branches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text,
	`phone` varchar(50),
	`working_hours` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `branches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_ar` varchar(255),
	`display_order` int DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `currency_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`currency` enum('JOD','SAR','EUR') NOT NULL,
	`exchange_rate` decimal(10,4) NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT true,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `currency_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `employees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`user_id` int,
	`name` varchar(255) NOT NULL,
	`email` varchar(320),
	`phone` varchar(50),
	`position` varchar(100),
	`branch_id` int,
	`hire_date` timestamp,
	`salary` decimal(10,2),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `employees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leave_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`employee_id` int NOT NULL,
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`reason` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `leave_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `menu_item_variants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`menu_item_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_ar` varchar(100),
	`price_adjustment` decimal(10,2) NOT NULL DEFAULT '0.00',
	`is_available` boolean NOT NULL DEFAULT true,
	CONSTRAINT `menu_item_variants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `menu_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`category_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_ar` varchar(255),
	`description` text,
	`description_ar` text,
	`image` text,
	`price` decimal(10,2) NOT NULL,
	`net_price` decimal(10,2),
	`tax_amount` decimal(10,2),
	`is_available` boolean NOT NULL DEFAULT true,
	`display_order` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `menu_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `modifiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`menu_item_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_ar` varchar(255),
	`price` decimal(10,2) NOT NULL DEFAULT '0.00',
	`is_available` boolean NOT NULL DEFAULT true,
	CONSTRAINT `modifiers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_item_modifiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`order_item_id` int NOT NULL,
	`modifier_id` int NOT NULL,
	`price` decimal(10,2) NOT NULL,
	CONSTRAINT `order_item_modifiers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`order_id` int NOT NULL,
	`menu_item_id` int NOT NULL,
	`variant_id` int,
	`quantity` int NOT NULL,
	`unit_price` decimal(10,2) NOT NULL,
	`subtotal` decimal(10,2) NOT NULL,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`branch_id` int NOT NULL,
	`order_number` varchar(50) NOT NULL,
	`order_type` enum('dine-in','takeaway','delivery') NOT NULL,
	`table_id` int,
	`cashier_id` int NOT NULL,
	`customer_name` varchar(255),
	`customer_phone` varchar(50),
	`status` enum('new','preparing','ready','served','completed','cancelled') NOT NULL DEFAULT 'new',
	`subtotal` decimal(10,2) NOT NULL,
	`tax_amount` decimal(10,2) NOT NULL,
	`discount_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
	`total` decimal(10,2) NOT NULL,
	`currency` enum('JOD','SAR','EUR') NOT NULL,
	`exchange_rate` decimal(10,4) NOT NULL DEFAULT '1.0000',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`preparing_at` timestamp,
	`ready_at` timestamp,
	`served_at` timestamp,
	`completed_at` timestamp,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_order_number_unique` UNIQUE(`order_number`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`order_id` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` enum('JOD','SAR','EUR') NOT NULL,
	`payment_method` enum('cash','card','wallet') NOT NULL,
	`paid_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `restaurants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`status` enum('pending','active','rejected','inactive') NOT NULL DEFAULT 'pending',
	`rejection_reason` text,
	`logo` text,
	`primary_color` varchar(7) DEFAULT '#3b82f6',
	`language` enum('en','ar') NOT NULL DEFAULT 'en',
	`address` text,
	`phone` varchar(50),
	`country` varchar(100),
	`city` varchar(100),
	`base_currency` enum('JOD','SAR','EUR') NOT NULL DEFAULT 'JOD',
	`tax_percentage` decimal(5,2) NOT NULL DEFAULT '16.00',
	`receipt_footer` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `restaurants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`branch_id` int NOT NULL,
	`cashier_id` int NOT NULL,
	`opening_cash` decimal(10,2) NOT NULL,
	`closing_cash` decimal(10,2),
	`expected_cash` decimal(10,2),
	`cash_difference` decimal(10,2),
	`total_sales` decimal(10,2),
	`opened_at` timestamp NOT NULL DEFAULT (now()),
	`closed_at` timestamp,
	CONSTRAINT `shifts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tables` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int NOT NULL,
	`branch_id` int NOT NULL,
	`area_id` int NOT NULL,
	`table_number` varchar(50) NOT NULL,
	`capacity` int NOT NULL DEFAULT 4,
	`qr_code` text,
	`is_available` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tables_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`restaurant_id` int,
	`email` varchar(320) NOT NULL,
	`password_hash` text NOT NULL,
	`name` varchar(255) NOT NULL,
	`role` enum('superadmin','owner','cashier','kitchen','hr') NOT NULL,
	`status` enum('pending','active','inactive') NOT NULL DEFAULT 'pending',
	`branch_id` int,
	`can_apply_discount` boolean DEFAULT false,
	`can_refund` boolean DEFAULT false,
	`can_cancel_order` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`last_signed_in` timestamp,
	CONSTRAINT `users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `areas` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `branch_idx` ON `areas` (`branch_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `attendance` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `employee_idx` ON `attendance` (`employee_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `audit_logs` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `audit_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `branches` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `categories` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `currency_settings` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `employees` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `leave_requests` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `employee_idx` ON `leave_requests` (`employee_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `menu_item_variants` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `menu_item_idx` ON `menu_item_variants` (`menu_item_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `menu_items` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `menu_items` (`category_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `modifiers` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `menu_item_idx` ON `modifiers` (`menu_item_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `order_item_modifiers` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `order_item_idx` ON `order_item_modifiers` (`order_item_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `order_items` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `orders` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `branch_idx` ON `orders` (`branch_id`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `order_number_idx` ON `orders` (`order_number`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `payments` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `order_idx` ON `payments` (`order_id`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `restaurants` (`status`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `shifts` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `branch_idx` ON `shifts` (`branch_id`);--> statement-breakpoint
CREATE INDEX `cashier_idx` ON `shifts` (`cashier_id`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `tables` (`restaurant_id`);--> statement-breakpoint
CREATE INDEX `branch_idx` ON `tables` (`branch_id`);--> statement-breakpoint
CREATE INDEX `area_idx` ON `tables` (`area_id`);--> statement-breakpoint
CREATE INDEX `email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `restaurant_idx` ON `users` (`restaurant_id`);