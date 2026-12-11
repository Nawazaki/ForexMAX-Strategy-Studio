CREATE TABLE `admin_notes` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`adminId` int NOT NULL,
	`note` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admin_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `clarification_requests` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`adminId` int NOT NULL,
	`question` text NOT NULL,
	`answer` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`answeredAt` timestamp,
	CONSTRAINT `clarification_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `deliverables` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`uploadedBy` int NOT NULL,
	`filename` varchar(255) NOT NULL,
	`contentType` varchar(120) NOT NULL,
	`objectKey` varchar(512) NOT NULL,
	`isBacktestReport` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `deliverables_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategies` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`market` varchar(30) NOT NULL,
	`symbol` varchar(40) NOT NULL,
	`timeframe` varchar(10) NOT NULL,
	`status` varchar(40) NOT NULL DEFAULT 'Draft',
	`data` longtext NOT NULL,
	`revision` int NOT NULL DEFAULT 1,
	`priority` varchar(20) NOT NULL DEFAULT 'Normal',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `strategies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategy_activity_logs` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`actorId` int NOT NULL,
	`action` varchar(80) NOT NULL,
	`details` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategy_activity_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategy_reviews` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`adminId` int NOT NULL,
	`decision` varchar(40) NOT NULL,
	`comment` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategy_reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategy_versions` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`version` int NOT NULL,
	`snapshot` longtext NOT NULL,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategy_versions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `notes_strategy_idx` ON `admin_notes` (`strategyId`);--> statement-breakpoint
CREATE INDEX `clarifications_strategy_idx` ON `clarification_requests` (`strategyId`);--> statement-breakpoint
CREATE INDEX `deliverables_strategy_idx` ON `deliverables` (`strategyId`);--> statement-breakpoint
CREATE INDEX `strategies_user_updated_idx` ON `strategies` (`userId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `strategies_status_idx` ON `strategies` (`status`);--> statement-breakpoint
CREATE INDEX `activity_strategy_idx` ON `strategy_activity_logs` (`strategyId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `reviews_strategy_idx` ON `strategy_reviews` (`strategyId`);--> statement-breakpoint
CREATE INDEX `versions_strategy_idx` ON `strategy_versions` (`strategyId`);