CREATE TABLE `approvalWorkflows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`entityType` enum('role_assignment','minutes','event','financial_transaction','quarterly_report') NOT NULL,
	`entityId` int NOT NULL,
	`requestedBy` int NOT NULL,
	`approverRole` varchar(100) NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`approvedBy` int,
	`comments` text,
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `approvalWorkflows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`entityType` varchar(100) NOT NULL,
	`entityId` int,
	`changes` json,
	`ipAddress` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `capacityBuildingAttendance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`userId` int NOT NULL,
	`attended` boolean NOT NULL DEFAULT false,
	`feedback` text,
	`registeredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `capacityBuildingAttendance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `capacityBuildingSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`committeeId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`topic` varchar(255) NOT NULL,
	`facilitator` varchar(255),
	`sessionDate` date NOT NULL,
	`startTime` varchar(10),
	`endTime` varchar(10),
	`location` varchar(255),
	`criteria` json,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `capacityBuildingSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `committeeMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`committeeId` int NOT NULL,
	`userId` int NOT NULL,
	`position` varchar(255),
	`joinedDate` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `committeeMembers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `committees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`headId` int NOT NULL,
	`type` enum('leadership','capacity_building','risk_audit','events_planning','spiritual_growth') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `committees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventParticipants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('invited','confirmed','attended','absent','cancelled') NOT NULL DEFAULT 'invited',
	`role` varchar(255),
	`registeredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `eventParticipants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`committeeId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`eventDate` date NOT NULL,
	`startTime` varchar(10),
	`endTime` varchar(10),
	`location` varchar(255),
	`eventType` enum('meeting','retreat','training','spiritual_growth','social','fundraiser') NOT NULL,
	`createdBy` int NOT NULL,
	`approvedBy` int,
	`approvalStatus` enum('planning','approved','confirmed','completed','cancelled') NOT NULL DEFAULT 'planning',
	`researchNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`transactionType` enum('income','expense') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`description` varchar(255) NOT NULL,
	`category` varchar(100),
	`transactionDate` date NOT NULL,
	`createdBy` int NOT NULL,
	`approvedBy` int,
	`approvalStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`receipt` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `groupRoles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('patron_priest','patron','matron','moderator','vice_moderator','secretary','vice_secretary','treasurer','organising_secretary','liturgist','member') NOT NULL,
	`assignedBy` int,
	`approvedBy` int,
	`approvalStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`assignedDate` timestamp NOT NULL DEFAULT (now()),
	`approvalDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `groupRoles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`userId` int,
	`firstName` varchar(255) NOT NULL,
	`lastName` varchar(255) NOT NULL,
	`email` varchar(320),
	`phone` varchar(20),
	`dateOfBirth` date,
	`address` text,
	`photoUrl` varchar(500),
	`emergencyContact` varchar(255),
	`emergencyPhone` varchar(20),
	`joinDate` date NOT NULL,
	`status` enum('active','inactive','suspended') NOT NULL DEFAULT 'active',
	`photoConsent` boolean NOT NULL DEFAULT false,
	`dataConsent` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `minutes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`committeeId` int,
	`createdBy` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`meetingDate` date NOT NULL,
	`attendees` json NOT NULL,
	`agenda` longtext NOT NULL,
	`decisions` longtext,
	`actionItems` json,
	`approvedBy` int,
	`approvalStatus` enum('draft','pending','approved','rejected') NOT NULL DEFAULT 'draft',
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `minutes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notepads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`outstationId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` longtext NOT NULL,
	`category` varchar(100),
	`archived` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notepads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `outstations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parishId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(255),
	`contact` varchar(255),
	`email` varchar(320),
	`phone` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `outstations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parishes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`archdiocese` varchar(255) NOT NULL DEFAULT 'Archdiocese of Nairobi',
	`location` varchar(255),
	`priest` varchar(255),
	`email` varchar(320),
	`phone` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parishes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quarterlyReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`quarter` varchar(10) NOT NULL,
	`year` int NOT NULL,
	`createdBy` int NOT NULL,
	`content` longtext NOT NULL,
	`metrics` json,
	`status` enum('draft','submitted','approved') NOT NULL DEFAULT 'draft',
	`submittedAt` timestamp,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `quarterlyReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `spiritualGrowthActivities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`outstationId` int NOT NULL,
	`committeeId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`activityType` enum('retreat','prayer_session','bible_study','mass','pilgrimage') NOT NULL,
	`theme` varchar(255),
	`activityDate` date NOT NULL,
	`startTime` varchar(10),
	`endTime` varchar(10),
	`location` varchar(255),
	`plannedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `spiritualGrowthActivities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`outstationId` int NOT NULL,
	`operation` enum('create','update','delete') NOT NULL,
	`entityType` varchar(100) NOT NULL,
	`entityId` int,
	`data` json,
	`status` enum('pending','synced','failed') NOT NULL DEFAULT 'pending',
	`retryCount` int NOT NULL DEFAULT 0,
	`lastError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`syncedAt` timestamp,
	CONSTRAINT `syncQueue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);