import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'svg', 'webp', 'gif']);
const ALLOWED_FOLDERS = new Set(['events', 'requirements']);

if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.warn('BLOB_READ_WRITE_TOKEN no esta configurada en las variables de entorno');
}

export async function POST(req: Request) {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { message: 'Servicio de almacenamiento no configurado' },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const folderInput = formData.get('folder');
    const folder =
      typeof folderInput === 'string' && ALLOWED_FOLDERS.has(folderInput)
        ? folderInput
        : 'events';

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'Archivo invalido' }, { status: 400 });
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !ALLOWED_EXTENSIONS.has(extension)) {
      return NextResponse.json(
        { message: 'Formato no permitido. Solo PDF, JPG, PNG, WEBP, GIF y SVG' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: 'El archivo supera el tamano maximo de 10MB' },
        { status: 400 }
      );
    }

    const path = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '-').substring(0, 100)}`;
    const uploaded = await put(path, file, {
      access: 'public',
      addRandomSuffix: true,
    });

    return NextResponse.json(
      {
        url: uploaded.url,
        pathname: uploaded.pathname,
        contentType: uploaded.contentType,
        size: file.size,
        nombre: file.name,
        tipo: extension,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    console.error('Error al subir archivo a Vercel Blob:', {
      message: errorMessage,
      fileName: typeof error === 'object' && error !== null && 'name' in error ? error.name : 'Unknown',
    });

    if (errorMessage.includes('unauthorized') || errorMessage.includes('Unauthorized')) {
      return NextResponse.json(
        { message: 'Token de Blob invalido o expirado' },
        { status: 401 }
      );
    }

    if (errorMessage.includes('private store') || errorMessage.includes('private access')) {
      return NextResponse.json(
        { message: 'Tu store Blob sigue en modo privado. Cambialo a public o usa access private.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { message: 'No se pudo subir el archivo. Intenta de nuevo.' },
      { status: 500 }
    );
  }
}
