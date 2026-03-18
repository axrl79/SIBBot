import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { eventFiles, events } from '@/db/schema';

const eventFileSchema = z.object({
  nombre: z.string().min(1),
  tipo: z.string().min(1),
  url: z.string().url(),
  tamano: z.number().int().nonnegative(),
});

const updateEventSchema = z
  .object({
    nombre: z.string().trim().min(1, 'El nombre del evento es requerido'),
    descripcion: z.string().trim().optional(),
    fechaInicio: z.string().min(1, 'La fecha de inicio es requerida'),
    fechaCaducidad: z.string().min(1, 'La fecha de caducidad es requerida'),
    archivos: z.array(eventFileSchema).default([]),
  })
  .superRefine((data, ctx) => {
    if (new Date(data.fechaInicio) >= new Date(data.fechaCaducidad)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'La fecha de caducidad debe ser posterior a la de inicio',
      });
    }
  });

function mapEventWithFiles(
  event: typeof events.$inferSelect,
  files: Array<typeof eventFiles.$inferSelect>
) {
  return {
    id: event.id,
    nombre: event.nombre,
    descripcion: event.descripcion,
    fechaInicio: event.fechaInicio,
    fechaCaducidad: event.fechaCaducidad,
    fechaRegistro: event.fechaRegistro.toISOString(),
    archivos: files.map((file) => ({
      id: file.id,
      nombre: file.nombre,
      tipo: file.tipo,
      url: file.url,
      tamano: file.tamano,
    })),
  };
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = updateEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const updated = await db
      .update(events)
      .set({
        nombre: data.nombre,
        descripcion: data.descripcion || null,
        fechaInicio: data.fechaInicio,
        fechaCaducidad: data.fechaCaducidad,
        updatedAt: new Date(),
      })
      .where(eq(events.id, id))
      .returning();

    const event = updated[0];
    if (!event) {
      return NextResponse.json({ message: 'Evento no encontrado' }, { status: 404 });
    }

    await db.delete(eventFiles).where(eq(eventFiles.eventId, id));

    let createdFiles: Array<typeof eventFiles.$inferSelect> = [];
    if (data.archivos.length > 0) {
      createdFiles = await db
        .insert(eventFiles)
        .values(
          data.archivos.map((file) => ({
            eventId: id,
            nombre: file.nombre,
            tipo: file.tipo,
            url: file.url,
            tamano: file.tamano,
          }))
        )
        .returning();
    }

    return NextResponse.json({ event: mapEventWithFiles(event, createdFiles) });
  } catch (error) {
    console.error('Error al actualizar evento:', error);
    return NextResponse.json(
      { message: 'No se pudo actualizar el evento' },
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

    const deleted = await db.delete(events).where(eq(events.id, id)).returning({ id: events.id });

    if (!deleted[0]) {
      return NextResponse.json({ message: 'Evento no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error al eliminar evento:', error);
    return NextResponse.json(
      { message: 'No se pudo eliminar el evento' },
      { status: 500 }
    );
  }
}
