import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'svg']);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'Archivo invalido' }, { status: 400 });
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !ALLOWED_EXTENSIONS.has(extension)) {
      return NextResponse.json(
        { message: 'Formato no permitido. Solo PDF, JPG, PNG y SVG' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: 'El archivo supera el tamano maximo de 10MB' },
        { status: 400 }
      );
    }

    const path = `events/${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const uploaded = await put(path, file, {
      access: 'public',
      addRandomSuffix: true,
    });

    return NextResponse.json({
      url: uploaded.url,
      pathname: uploaded.pathname,
      contentType: uploaded.contentType,
      size: file.size,
      nombre: file.name,
      tipo: extension,
    });
  } catch (error) {
    console.error('Error al subir archivo a Vercel Blob:', error);
    return NextResponse.json(
      { message: 'No se pudo subir el archivo' },
      { status: 500 }
    );
  }
}
