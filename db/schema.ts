import {
	boolean,
	date,
	foreignKey,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
	varchar,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
	'users',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		nombre: varchar('nombre', { length: 120 }).notNull(),
		apellidoPaterno: varchar('apellido_paterno', { length: 120 }).notNull(),
		apellidoMaterno: varchar('apellido_materno', { length: 120 }).notNull(),
		correo: varchar('correo', { length: 255 }).notNull(),
		passwordHash: text('password_hash').notNull(),
		fotoPerfil: text('foto_perfil'),
		activo: boolean('activo').notNull().default(true),
		fechaRegistro: timestamp('fecha_registro', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => ({
		usersCorreoUnique: uniqueIndex('users_correo_unique').on(table.correo),
		usersFechaRegistroIdx: index('users_fecha_registro_idx').on(table.fechaRegistro),
	})
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const events = pgTable(
	'events',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		nombre: varchar('nombre', { length: 200 }).notNull(),
		descripcion: text('descripcion'),
		fechaInicio: date('fecha_inicio').notNull(),
		fechaCaducidad: date('fecha_caducidad').notNull(),
		fechaRegistro: timestamp('fecha_registro', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => ({
		eventsFechaInicioIdx: index('events_fecha_inicio_idx').on(table.fechaInicio),
		eventsFechaCaducidadIdx: index('events_fecha_caducidad_idx').on(table.fechaCaducidad),
	})
);

export const eventFiles = pgTable(
	'event_files',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		eventId: uuid('event_id').notNull(),
		nombre: varchar('nombre', { length: 255 }).notNull(),
		tipo: varchar('tipo', { length: 20 }).notNull(),
		url: text('url').notNull(),
		tamano: integer('tamano').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => ({
		eventFilesEventIdIdx: index('event_files_event_id_idx').on(table.eventId),
		eventFilesEventFk: foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: 'event_files_event_id_fkey',
		}).onDelete('cascade'),
	})
);

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type EventFile = typeof eventFiles.$inferSelect;
export type NewEventFile = typeof eventFiles.$inferInsert;
