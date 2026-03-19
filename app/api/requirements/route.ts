import { NextResponse } from 'next/server';
import { asc, desc, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { requirementFiles, requirements } from '@/db/schema';

const requirementFileSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre del archivo es requerido'),
  tipo: z.string().trim().min(1, 'El tipo del archivo es requerido'),
  url: z.string().url('La URL del archivo es invalida'),
});

const createRequirementSchema = z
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

export async function GET() {
  try {
    const dbRequirements = await db
      .select()
      .from(requirements)
      .orderBy(desc(requirements.fechaRegistro));

    if (dbRequirements.length === 0) {
      return NextResponse.json({ requirements: [] });
    }

    const ids = dbRequirements.map((item) => item.id);
    const dbFiles = await db
      .select()
      .from(requirementFiles)
      .where(inArray(requirementFiles.requirementId, ids))
      .orderBy(asc(requirementFiles.createdAt));

    const filesByRequirement = new Map<string, Array<typeof requirementFiles.$inferSelect>>();
    for (const file of dbFiles) {
      const list = filesByRequirement.get(file.requirementId) ?? [];
      list.push(file);
      filesByRequirement.set(file.requirementId, list);
    }

    return NextResponse.json({
      requirements: dbRequirements.map((item) =>
        mapRequirementWithFiles(item, filesByRequirement.get(item.id) ?? [])
      ),
    });
  } catch (error) {
    console.error('Error al listar requisitos:', error);
    return NextResponse.json(
      { message: 'No se pudieron listar los requisitos' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createRequirementSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isPermanent = data.duracionPermanente ?? data.fechaCaducidad === 'nunca';

    const created = await db
      .insert(requirements)
      .values({
        nombre: data.nombre,
        fechaInicio: data.fechaInicio,
        fechaCaducidad: isPermanent ? null : data.fechaCaducidad ?? null,
        duracionPermanente: isPermanent,
      })
      .returning();

    const requirement = created[0];

    let createdFiles: Array<typeof requirementFiles.$inferSelect> = [];
    if (data.archivos.length > 0) {
      createdFiles = await db
        .insert(requirementFiles)
        .values(
          data.archivos.map((file) => ({
            requirementId: requirement.id,
            nombre: file.nombre,
            tipo: file.tipo,
            url: file.url,
          }))
        )
        .returning();
    }

    return NextResponse.json(
      { requirement: mapRequirementWithFiles(requirement, createdFiles) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al crear requisito:', error);
    return NextResponse.json(
      { message: 'No se pudo crear el requisito' },
      { status: 500 }
    );
  }
}
