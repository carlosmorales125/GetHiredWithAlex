ALTER TABLE `documents` ADD `cause` text;--> statement-breakpoint
ALTER TABLE `documents` ADD `undone` integer DEFAULT 0 NOT NULL;