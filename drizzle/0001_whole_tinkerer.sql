CREATE TABLE "event_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"nombre" varchar(255) NOT NULL,
	"tipo" varchar(20) NOT NULL,
	"url" text NOT NULL,
	"tamano" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(200) NOT NULL,
	"descripcion" text,
	"fecha_inicio" date NOT NULL,
	"fecha_caducidad" date NOT NULL,
	"fecha_registro" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "event_files" ADD CONSTRAINT "event_files_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "event_files_event_id_idx" ON "event_files" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "events_fecha_inicio_idx" ON "events" USING btree ("fecha_inicio");--> statement-breakpoint
CREATE INDEX "events_fecha_caducidad_idx" ON "events" USING btree ("fecha_caducidad");