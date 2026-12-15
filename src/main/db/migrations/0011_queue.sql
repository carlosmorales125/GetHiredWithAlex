ALTER TABLE `applications` ADD `notes` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `applications` ADD `fill_log_json` text;--> statement-breakpoint
ALTER TABLE `applications` ADD `apply_requested` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `jobs` ADD `read_run_id` text;--> statement-breakpoint
ALTER TABLE `jobs` ADD `queue_position` integer;--> statement-breakpoint
ALTER TABLE `jobs` ADD `batch` text DEFAULT 'documents' NOT NULL;--> statement-breakpoint
ALTER TABLE `jobs` ADD `duplicate_ok` integer DEFAULT false NOT NULL;--> statement-breakpoint
-- Jobs still being worked on join the queue in the order they were added.
UPDATE `jobs` SET `batch` = 'read' WHERE NOT EXISTS (SELECT 1 FROM `applications` a WHERE a.`job_id` = `jobs`.`id`);--> statement-breakpoint
UPDATE `jobs` SET `queue_position` = `rowid` WHERE
  (`structured_json` IS NULL AND `problem` IS NULL)
  OR EXISTS (SELECT 1 FROM `applications` a WHERE a.`job_id` = `jobs`.`id` AND a.`status` IN ('waiting', 'working', 'applying'));
