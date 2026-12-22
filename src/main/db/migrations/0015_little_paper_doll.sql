ALTER TABLE `documents` ADD `stated_json` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD `based_on` integer;