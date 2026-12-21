CREATE TABLE `command_log` (
	`id` text PRIMARY KEY NOT NULL,
	`application_id` text,
	`thread_id` text NOT NULL,
	`input_kind` text NOT NULL,
	`transcript_redacted` text NOT NULL,
	`command_json` text NOT NULL,
	`result` text NOT NULL,
	`document_version_id` text,
	`stt_engine` text,
	`cost_usd` real,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`document_version_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE set null
);
