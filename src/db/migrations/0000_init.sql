CREATE TABLE `saved_words` (
	`user_id` text NOT NULL,
	`word` text NOT NULL,
	`phonetic` text,
	`meanings` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `word`)
);
