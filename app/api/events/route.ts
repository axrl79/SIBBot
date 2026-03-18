import { NextResponse } from 'next/server';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { eventFiles, events } from '@/db/schema';

const eventFileSchema = z.object({
  nombre: z.string().min(1),
  tipo: z.string().min(1),
  url: z.string().url(),
  tamano: z.number().int().nonnegative(),
});

const createEventSchema = z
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

export async function GET() {
  try {
    const dbEvents = await db.select().from(events).orderBy(desc(events.fechaRegistro));

    if (dbEvents.length === 0) {
      return NextResponse.json({ events: [] });
    }

    const ids = dbEvents.map((event) => event.id);
    const dbFiles = await db
      .select()
      .from(eventFiles)
      .where(inArray(eventFiles.eventId, ids))
      .orderBy(asc(eventFiles.createdAt));

    const filesByEvent = new Map<string, Array<typeof eventFiles.$inferSelect>>();
    for (const file of dbFiles) {
      const list = filesByEvent.get(file.eventId) ?? [];
      list.push(file);
      filesByEvent.set(file.eventId, list);
    }

    return NextResponse.json({
      events: dbEvents.map((event) => mapEventWithFiles(event, filesByEvent.get(event.id) ?? [])),
    });
  } catch (error) {
    console.error('Error al listar eventos:', error);
    return NextResponse.json(
      { message: 'No se pudieron listar los eventos' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const created = await db
      .insert(events)
      .values({
        nombre: data.nombre,
        descripcion: data.descripcion || null,
        fechaInicio: data.fechaInicio,
        fechaCaducidad: data.fechaCaducidad,
      })
      .returning();

    const event = created[0];

    let createdFiles: Array<typeof eventFiles.$inferSelect> = [];
    if (data.archivos.length > 0) {
      createdFiles = await db
        .insert(eventFiles)
        .values(
          data.archivos.map((file) => ({
            eventId: event.id,
            nombre: file.nombre,
            tipo: file.tipo,
            url: file.url,
            tamano: file.tamano,
          }))
        )
        .returning();
    }

    return NextResponse.json(
      { event: mapEventWithFiles(event, createdFiles) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al crear evento:', error);
    return NextResponse.json(
      { message: 'No se pudo crear el evento' },
      { status: 500 }
    );
  }
}
