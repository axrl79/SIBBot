CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"apellido_paterno" varchar(120) NOT NULL,
	"apellido_materno" varchar(120) NOT NULL,
	"correo" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"foto_perfil" text,
	"activo" boolean DEFAULT true NOT NULL,
	"fecha_registro" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "users_correo_unique" ON "users" USING btree ("correo");--> statement-breakpoint
CREATE INDEX "users_fecha_registro_idx" ON "users" USING btree ("fecha_registro");