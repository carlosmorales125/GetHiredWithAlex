CREATE TABLE `agent_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`graph` text NOT NULL,
	`status` text NOT NULL,
	`error` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `llm_usage` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`run_id` text NOT NULL,
	`task` text NOT NULL,
	`provider` text NOT NULL,
	`model` text NOT NULL,
	`prompt_version` text NOT NULL,
	`input_tokens` integer,
	`output_tokens` integer,
	`cost` real,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `model_capabilities` (
	`server` text NOT NULL,
	`model` text NOT NULL,
	`structured` text NOT NULL,
	`tools` integer NOT NULL,
	`checked_at` integer NOT NULL,
	PRIMARY KEY(`server`, `model`)
);
