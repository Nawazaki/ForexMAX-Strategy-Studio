CREATE TABLE `strategy_rules` (
	`id` varchar(36) NOT NULL,
	`strategyId` varchar(36) NOT NULL,
	`version` int NOT NULL,
	`rules` longtext NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategy_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `strategy_rules` ADD CONSTRAINT `strategy_rules_strategyId_strategies_id_fk` FOREIGN KEY (`strategyId`) REFERENCES `strategies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `rules_strategy_version_idx` ON `strategy_rules` (`strategyId`,`version`);