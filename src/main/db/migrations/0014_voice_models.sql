CREATE TABLE `voice_models` (
	`id` text PRIMARY KEY NOT NULL,
	`state` text NOT NULL,
	`bytes` integer NOT NULL,
	`last_used_at` integer,
	`downloaded_at` integer
);
