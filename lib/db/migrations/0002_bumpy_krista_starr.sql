ALTER TABLE "users" ADD COLUMN "isVerified" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "is_verified";