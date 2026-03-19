import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { del } from '@vercel/blob';
import { z } from 'zod';
import { db } from '@/db';
import { requirementFiles, requirements } from '@/db/schema';

const requirementFileSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre del archivo es requerido'),
  tipo: z.string().trim().min(1, 'El tipo del archivo es requerido'),
  url: z.string().url('La URL del archivo es invalida'),
});

const updateRequirementSchema = z
  .object({
    nombre: z.string().trim().min(1, 'El nombre del requisito es requerido'),
    fechaInicio: z.string().min(1, 'La fecha de inicio es requerida'),
    fechaCaducidad: z.string().optional(),
    duracionPermanente: z.boolean().optional(),
    archivos: z.array(requirementFileSchema).default([]),
  })
  .superRefine((data, ctx) => {
    const isPermanent = data.duracionPermanente ?? data.fechaCaducidad === 'nunca';

    if (!isPermanent && !data.fechaCaducidad) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fechaCaducidad'],
        message: 'La fecha de caducidad es requerida si no es permanente',
      });
      return;
    }

    if (!isPermanent && data.fechaCaducidad && data.fechaCaducidad !== 'nunca') {
      if (new Date(data.fechaInicio) >= new Date(data.fechaCaducidad)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fechaCaducidad'],
          message: 'La fecha de caducidad debe ser posterior a la fecha de inicio',
        });
      }
    }
  });

function mapRequirementWithFiles(
  requirement: typeof requirements.$inferSelect,
  files: Array<typeof requirementFiles.$inferSelect>
) {
  return {
    id: requirement.id,
    nombre: requirement.nombre,
    fechaInicio: requirement.fechaInicio,
    fechaCaducidad: requirement.duracionPermanente || !requirement.fechaCaducidad ? 'nunca' : requirement.fechaCaducidad,
    duracionPermanente: requirement.duracionPermanente,
    fechaRegistro: requirement.fechaRegistro.toISOString(),
    archivos: files.map((file) => ({
      id: file.id,
      nombre: file.nombre,
      tipo: file.tipo,
      url: file.url,
    })),
  };
}

function getBlobUrlCandidates(urls: string[]) {
  const unique = Array.from(new Set(urls));
  return unique.filter((url) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.includes('.blob.vercel-storage.com');
    } catch {
      return false;
    }
  });
}

async function deleteBlobFiles(urls: string[]) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return;
  }

  const candidates = getBlobUrlCandidates(urls);
  if (candidates.length === 0) {
    return;
  }

  try {
    await del(candidates);
  } catch (error) {
    console.error('No se pudieron eliminar archivos en Vercel Blob:', error);
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const requirementRows = await db
      .select()
      .from(requirements)
      .where(eq(requirements.id, id));

    const requirement = requirementRows[0];
    if (!requirement) {
      return NextResponse.json({ message: 'Requisito no encontrado' }, { status: 404 });
    }

    const files = await db
      .select()
      .from(requirementFiles)
      .where(eq(requirementFiles.requirementId, id))
      .orderBy(asc(requirementFiles.createdAt));

    return NextResponse.json({ requirement: mapRequirementWithFiles(requirement, files) });
  } catch (error) {
    console.error('Error al obtener requisito:', error);
    return NextResponse.json(
      { message: 'No se pudo obtener el requisito' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = updateRequirementSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isPermanent = data.duracionPermanente ?? data.fechaCaducidad === 'nunca';

    const previousFiles = await db
      .select()
      .from(requirementFiles)
      .where(eq(requirementFiles.requirementId, id));

    const updated = await db
      .update(requirements)
      .set({
        nombre: data.nombre,
        fechaInicio: data.fechaInicio,
        fechaCaducidad: isPermanent ? null : data.fechaCaducidad ?? null,
        duracionPermanente: isPermanent,
        updatedAt: new Date(),
      })
      .where(eq(requirements.id, id))
      .returning();

    const requirement = updated[0];
    if (!requirement) {
      return NextResponse.json({ message: 'Requisito no encontrado' }, { status: 404 });
    }

    await db.delete(requirementFiles).where(eq(requirementFiles.requirementId, id));

    let createdFiles: Array<typeof requirementFiles.$inferSelect> = [];
    if (data.archivos.length > 0) {
      createdFiles = await db
        .insert(requirementFiles)
        .values(
          data.archivos.map((file) => ({
            requirementId: id,
            nombre: file.nombre,
            tipo: file.tipo,
            url: file.url,
          }))
        )
        .returning();
    }

    const incomingUrls = new Set(data.archivos.map((file) => file.url));
    const removedBlobUrls = previousFiles
      .filter((file) => !incomingUrls.has(file.url))
      .map((file) => file.url);

    await deleteBlobFiles(removedBlobUrls);

    return NextResponse.json({ requirement: mapRequirementWithFiles(requirement, createdFiles) });
  } catch (error) {
    console.error('Error al actualizar requisito:', error);
    return NextResponse.json(
      { message: 'No se pudo actualizar el requisito' },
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

    const files = await db
      .select()
      .from(requirementFiles)
      .where(eq(requirementFiles.requirementId, id));

    const deleted = await db
      .delete(requirements)
      .where(eq(requirements.id, id))
      .returning({ id: requirements.id });

    if (!deleted[0]) {
      return NextResponse.json({ message: 'Requisito no encontrado' }, { status: 404 });
    }

    await deleteBlobFiles(files.map((file) => file.url));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error al eliminar requisito:', error);
    return NextResponse.json(
      { message: 'No se pudo eliminar el requisito' },
      { status: 500 }
    );
  }
}
