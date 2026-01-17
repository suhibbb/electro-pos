ALTER TABLE `employees` ADD `hourly_rate` decimal(10,2);--> statement-breakpoint
ALTER TABLE `employees` ADD `daily_hours` decimal(4,2) DEFAULT '8.00';--> statement-breakpoint
ALTER TABLE `orders` ADD `driver_name` varchar(255);--> statement-breakpoint
ALTER TABLE `orders` ADD `shift_id` int;