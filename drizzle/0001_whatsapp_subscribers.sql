CREATE TABLE "whatsapp_subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"phone" text NOT NULL,
	"welcome_status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "whatsapp_subscribers_phone_unique" UNIQUE("phone")
);
