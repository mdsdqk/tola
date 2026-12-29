CREATE TABLE `app_state` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `gold_rates` (
	`id` text PRIMARY KEY NOT NULL,
	`price_paise_per_gram` integer NOT NULL,
	`as_of` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `gold_rates_latest_idx` ON `gold_rates` (`as_of`);--> statement-breakpoint
CREATE TABLE `holdings` (
	`id` text PRIMARY KEY NOT NULL,
	`portfolio_id` text NOT NULL,
	`member_id` text NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`jewellery_type` text,
	`fineness` integer,
	`gross_weight_mg` integer,
	`net_weight_mg` integer,
	`huid` text,
	`current_value_paise` integer,
	`acquisition` text NOT NULL,
	`acquired_on` text,
	`purchase_price_paise` integer,
	`making_charges_paise` integer,
	`gst_paise` integer,
	`seller` text,
	`notes` text,
	`status` text DEFAULT 'held' NOT NULL,
	`sold_on` text,
	`sale_price_paise` integer,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`portfolio_id`) REFERENCES `portfolios`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `holdings_list_idx` ON `holdings` (`portfolio_id`,`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `holdings_member_idx` ON `holdings` (`member_id`);--> statement-breakpoint
CREATE TABLE `members` (
	`id` text PRIMARY KEY NOT NULL,
	`portfolio_id` text NOT NULL,
	`name` text NOT NULL,
	`relation` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`portfolio_id`) REFERENCES `portfolios`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `portfolios` (
	`id` text PRIMARY KEY NOT NULL,
	`buyback_jewellery_bps` integer DEFAULT 1000 NOT NULL,
	`buyback_coin_bps` integer DEFAULT 300 NOT NULL,
	`buyback_bar_bps` integer DEFAULT 200 NOT NULL,
	`buyback_digital_bps` integer DEFAULT 300 NOT NULL,
	`buyback_sgb_bps` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text
);
