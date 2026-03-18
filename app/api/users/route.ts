import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { randomBytes, scryptSync } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';

const createUserSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es requerido'),
  apellidoPaterno: z.string().trim().min(1, 'El apellido paterno es requerido'),
  apellidoMaterno: z.string().trim().min(1, 'El apellido materno es requerido'),
  correo: z.string().trim().email('Correo invalido'),
  password: z.string().min(6, 'La contrasena debe tener al menos 6 caracteres'),
  fotoPerfil: z.string().nullable().optional(),
});

function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function toUserDto(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    nombre: user.nombre,
    apellidoPaterno: user.apellidoPaterno,
    apellidoMaterno: user.apellidoMaterno,
    correo: user.correo,
    fotoPerfil: user.fotoPerfil,
    activo: user.activo,
    fechaRegistro: user.fechaRegistro.toISOString(),
  };
}

export async function GET() {
  try {
    const rows = await db.select().from(users).orderBy(desc(users.fechaRegistro));
    return NextResponse.json({ users: rows.map(toUserDto) });
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return NextResponse.json(
      { message: 'No se pudieron listar los usuarios' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = createUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = result.data;
    const inserted = await db
      .insert(users)
      .values({
        nombre: data.nombre,
        apellidoPaterno: data.apellidoPaterno,
        apellidoMaterno: data.apellidoMaterno,
        correo: data.correo.toLowerCase(),
        passwordHash: hashPassword(data.password),
        fotoPerfil: data.fotoPerfil ?? null,
      })
      .returning();

    return NextResponse.json({ user: toUserDto(inserted[0]) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('duplicate key')) {
      return NextResponse.json(
        { message: 'El correo ya esta registrado' },
        { status: 409 }
      );
    }

    console.error('Error al crear usuario:', error);
    return NextResponse.json(
      { message: 'No se pudo crear el usuario' },
      { status: 500 }
    );
  }
}
