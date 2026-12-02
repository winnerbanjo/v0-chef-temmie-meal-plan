ALTER TABLE "products" ADD COLUMN "welcome_email_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "welcome_email_subject" text;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "welcome_email_html" text;
