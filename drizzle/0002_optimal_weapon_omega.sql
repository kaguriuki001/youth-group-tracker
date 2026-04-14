CREATE TABLE `financialCommitteeMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`financialCommitteeId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('member','head','treasurer','auditor') NOT NULL,
	`accessLevel` enum('view','edit','approve','admin') NOT NULL,
	`addedBy` int NOT NULL,
	`addedDate` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `financialCommitteeMembers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialCommittees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`committeeId` int NOT NULL,
	`treasurerId` int NOT NULL,
	`name` varchar(255) NOT NULL DEFAULT 'Financial Committee',
	`description` text,
	`budget` decimal(12,2),
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialCommittees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialInflows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`financialCommitteeId` int,
	`source` varchar(255) NOT NULL,
	`category` varchar(100) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`description` text,
	`transactionDate` date NOT NULL,
	`receiptUrl` varchar(500),
	`approvalStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`approvalDate` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialInflows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialOutflows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`financialCommitteeId` int,
	`payeeName` varchar(255) NOT NULL,
	`category` varchar(100) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`description` text,
	`transactionDate` date NOT NULL,
	`receiptUrl` varchar(500),
	`approvalStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`approvalDate` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialOutflows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialReconciliations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`financialCommitteeId` int,
	`period` varchar(50) NOT NULL,
	`startDate` date NOT NULL,
	`endDate` date NOT NULL,
	`totalInflows` decimal(12,2) NOT NULL,
	`totalOutflows` decimal(12,2) NOT NULL,
	`balance` decimal(12,2) NOT NULL,
	`notes` text,
	`approvalStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`approvalDate` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `financialReconciliations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `memberReminderPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`memberId` int NOT NULL,
	`outstationId` int NOT NULL,
	`receiveReminders` boolean NOT NULL DEFAULT true,
	`receiveEmails` boolean NOT NULL DEFAULT true,
	`receiveSMS` boolean NOT NULL DEFAULT false,
	`unsubscribedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `memberReminderPreferences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reminderRecipients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reminderId` int NOT NULL,
	`memberId` int NOT NULL,
	`sentAt` timestamp,
	`status` enum('pending','sent','failed','bounced') NOT NULL DEFAULT 'pending',
	`optedOut` boolean NOT NULL DEFAULT false,
	`optOutDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reminderRecipients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`createdBy` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` longtext NOT NULL,
	`reminderType` enum('meeting','event','fundraiser','training','announcement','general') NOT NULL,
	`scheduledDate` timestamp,
	`sentAt` timestamp,
	`status` enum('draft','scheduled','sent','failed') NOT NULL DEFAULT 'draft',
	`recipientCount` int DEFAULT 0,
	`successCount` int DEFAULT 0,
	`failureCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reminders_id` PRIMARY KEY(`id`)
);
