CREATE TABLE `jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text,
	`page_json` text,
	`structured_json` text,
	`problem` text,
	`run_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
