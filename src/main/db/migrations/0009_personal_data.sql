CREATE TABLE `answer_bank` (
	`id` text PRIMARY KEY NOT NULL,
	`question` text NOT NULL,
	`question_normalized` text NOT NULL,
	`answer` text NOT NULL,
	`source` text NOT NULL,
	`company` text,
	`times_used` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `personal_items` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`data_json` text NOT NULL,
	`source` text NOT NULL,
	`position` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`last_used_at` integer
);
