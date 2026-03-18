import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';

const updateUserSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es requerido'),
  apellidoPaterno: z.string().trim().min(1, 'El apellido paterno es requerido'),
  apellidoMaterno: z.string().trim().min(1, 'El apellido materno es requerido'),
  correo: z.string().trim().email('Correo invalido'),
  fotoPerfil: z.string().nullable().optional(),
  activo: z.boolean().optional(),
});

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

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const result = updateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = result.data;

    const updated = await db
      .update(users)
      .set({
        nombre: data.nombre,
        apellidoPaterno: data.apellidoPaterno,
        apellidoMaterno: data.apellidoMaterno,
        correo: data.correo.toLowerCase(),
        fotoPerfil: data.fotoPerfil ?? null,
        activo: data.activo ?? true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    if (!updated[0]) {
      return NextResponse.json(
        { message: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: toUserDto(updated[0]) });
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('duplicate key')) {
      return NextResponse.json(
        { message: 'El correo ya esta registrado' },
        { status: 409 }
      );
    }

    console.error('Error al actualizar usuario:', error);
    return NextResponse.json(
      { message: 'No se pudo actualizar el usuario' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const deleted = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });

    if (!deleted[0]) {
      return NextResponse.json(
        { message: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return NextResponse.json(
      { message: 'No se pudo eliminar el usuario' },
      { status: 500 }
    );
  }
}
