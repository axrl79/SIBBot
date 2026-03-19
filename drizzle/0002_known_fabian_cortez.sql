CREATE TABLE "requirement_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requirement_id" uuid NOT NULL,
	"nombre" varchar(255) NOT NULL,
	"tipo" varchar(120) NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requirements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(200) NOT NULL,
	"fecha_inicio" date NOT NULL,
	"fecha_caducidad" date,
	"duracion_permanente" boolean DEFAULT true NOT NULL,
	"fecha_registro" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "requirement_files" ADD CONSTRAINT "requirement_files_requirement_id_fkey" FOREIGN KEY ("requirement_id") REFERENCES "public"."requirements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "requirement_files_requirement_id_idx" ON "requirement_files" USING btree ("requirement_id");--> statement-breakpoint
CREATE INDEX "requirements_fecha_inicio_idx" ON "requirements" USING btree ("fecha_inicio");--> statement-breakpoint
CREATE INDEX "requirements_fecha_caducidad_idx" ON "requirements" USING btree ("fecha_caducidad");--> statement-breakpoint
CREATE INDEX "requirements_duracion_permanente_idx" ON "requirements" USING btree ("duracion_permanente");