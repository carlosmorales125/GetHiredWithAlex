CREATE TABLE `letter_samples` (
	`id` text PRIMARY KEY NOT NULL,
	`source_name` text NOT NULL,
	`source_file` text NOT NULL,
	`raw_text` text NOT NULL,
	`layout_json` text,
	`style_id` text,
	`run_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`style_id`) REFERENCES `letter_styles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `letter_styles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`style_json` text NOT NULL,
	`layout_json` text,
	`is_default` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
