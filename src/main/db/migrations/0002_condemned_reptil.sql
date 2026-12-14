CREATE TABLE `base_resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`source_name` text NOT NULL,
	`source_file` text NOT NULL,
	`raw_text` text NOT NULL,
	`structured_json` text,
	`checks_json` text,
	`run_id` text,
	`is_default` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
