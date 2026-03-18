'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, File, Upload, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Event, type EventFile, useEvents } from '@/context/events-context';

const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'svg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

interface PendingFile {
  id: string;
  nombre: string;
  tipo: string;
  tamaño: number;
  file: File;
}

interface EventEditModalProps {
  open: boolean;
  event: Event | null;
  onOpenChange: (open: boolean) => void;
}

export function EventEditModal({ open, event, onOpenChange }: EventEditModalProps) {
  const { updateEvent } = useEvents();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nombre, setNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaCaducidad, setFechaCaducidad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [existingFiles, setExistingFiles] = useState<EventFile[]>([]);
  const [newFiles, setNewFiles] = useState<PendingFile[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!event) {
      return;
    }

    setNombre(event.nombre);
    setFechaInicio(event.fechaInicio);
    setFechaCaducidad(event.fechaCaducidad);
    setDescripcion(event.descripcion ?? '');
    setExistingFiles(event.archivos);
    setNewFiles([]);
    setError('');
  }, [event]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) {
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const extension = file.name.split('.').pop()?.toLowerCase();

      if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
        setError(`Archivo ${file.name}: Formato no permitido. Solo PDF, JPG, PNG, SVG`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`Archivo ${file.name}: Supera el tamano maximo de 10MB`);
        continue;
      }

      setNewFiles((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          nombre: file.name,
          tipo: extension,
          tamaño: file.size,
          file,
        },
      ]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeExistingFile = (id: string) => {
    setExistingFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const removeNewFile = (id: string) => {
    setNewFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const uploadFileToBlob = async (file: PendingFile): Promise<Omit<EventFile, 'id'>> => {
    const formData = new FormData();
    formData.append('file', file.file);

    const response = await fetch('/api/uploads', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let message = `No se pudo subir ${file.nombre}`;
      try {
        const payload = await response.json();
        if (payload?.message) {
          message = payload.message;
        }
      } catch {
        // Ignorado para mantener mensaje por defecto.
      }
      throw new Error(message);
    }

    const payload = (await response.json()) as {
      nombre: string;
      tipo: string;
      url: string;
      size: number;
    };

    return {
      nombre: payload.nombre,
      tipo: payload.tipo,
      url: payload.url,
      tamaño: payload.size,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!event) {
      setError('No hay evento seleccionado');
      return;
    }

    if (!nombre.trim()) {
      setError('El nombre del evento es requerido');
      return;
    }

    if (!fechaInicio || !fechaCaducidad) {
      setError('Debes completar fecha de inicio y caducidad');
      return;
    }

    if (new Date(fechaInicio) >= new Date(fechaCaducidad)) {
      setError('La fecha de caducidad debe ser posterior a la de inicio');
      return;
    }

    try {
      setLoading(true);

      const uploadedFiles: Omit<EventFile, 'id'>[] = [];
      for (const file of newFiles) {
        uploadedFiles.push(await uploadFileToBlob(file));
      }

      const mergedFiles: Omit<EventFile, 'id'>[] = [
        ...existingFiles.map((file) => ({
          nombre: file.nombre,
          tipo: file.tipo,
          url: file.url,
          tamaño: file.tamaño,
        })),
        ...uploadedFiles,
      ];

      await updateEvent(event.id, {
        nombre: nombre.trim(),
        fechaInicio,
        fechaCaducidad,
        descripcion: descripcion.trim(),
        archivos: mergedFiles,
      });

      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar el evento';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const totalFiles = [...existingFiles, ...newFiles];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Evento</DialogTitle>
          <DialogDescription>
            Actualiza el evento y sus archivos. Los nuevos archivos se guardan en Vercel Blob.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Nombre del Evento *</label>
            <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Descripcion</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-secondary/50 border border-primary/20 rounded-md text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Fecha de Inicio *</label>
              <Input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Fecha de Caducidad *</label>
              <Input type="date" value={fechaCaducidad} onChange={(e) => setFechaCaducidad(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Archivos</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary/30 rounded-lg p-6 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all"
            >
              <Upload className="w-7 h-7 text-primary/60 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">Agregar PDF o imagenes</p>
              <p className="text-xs text-muted-foreground mt-1">Maximo 10MB por archivo</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.svg"
              onChange={handleFileSelect}
              className="hidden"
            />

            {totalFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">Archivos ({totalFiles.length})</p>
                {existingFiles.map((archivo) => (
                  <div key={archivo.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg border border-primary/10">
                    <File className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{archivo.nombre}</p>
                      <p className="text-xs text-muted-foreground">{(archivo.tamaño / 1024).toFixed(2)} KB</p>
                    </div>
                    <button type="button" onClick={() => removeExistingFile(archivo.id)} className="p-1 hover:bg-destructive/20 rounded transition-colors">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ))}
                {newFiles.map((archivo) => (
                  <div key={archivo.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg border border-primary/10">
                    <File className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{archivo.nombre}</p>
                      <p className="text-xs text-muted-foreground">{(archivo.tamaño / 1024).toFixed(2)} KB</p>
                    </div>
                    <button type="button" onClick={() => removeNewFile(archivo.id)} className="p-1 hover:bg-destructive/20 rounded transition-colors">
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="flex gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
