import {
	boolean,
	index,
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
