'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Upload, X, File } from 'lucide-react';
import { useEvents, Event, EventFile } from '@/context/events-context';

interface EventRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ALLOWED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'svg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function EventRegistrationModal({
  open,
  onOpenChange,
}: EventRegistrationModalProps) {
  const [nombre, setNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaCaducidad, setFechaCaducidad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [archivos, setArchivos] = useState<EventFile[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addEvent } = useEvents();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const extension = file.name.split('.').pop()?.toLowerCase();

      // Validar tipo de archivo
      if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
        setError(`Archivo ${file.name}: Formato no permitido. Solo PDF, JPG, PNG, SVG`);
        continue;
      }

      // Validar tamaño
      if (file.size > MAX_FILE_SIZE) {
        setError(`Archivo ${file.name}: Supera el tamaño máximo de 10MB`);
        continue;
      }

      // Crear URL para el archivo
      const url = URL.createObjectURL(file);

      const newFile: EventFile = {
        id: `${Date.now()}-${Math.random()}`,
        nombre: file.name,
        tipo: extension,
        url,
        tamaño: file.size,
      };

      setArchivos([...archivos, newFile]);
    }

    // Limpiar input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (id: string) => {
    setArchivos(archivos.filter((f) => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validaciones
      if (!nombre.trim()) {
        setError('El nombre del evento es requerido');
        setLoading(false);
        return;
      }

      if (!fechaInicio) {
        setError('La fecha de inicio es requerida');
        setLoading(false);
        return;
      }

      if (!fechaCaducidad) {
        setError('La fecha de caducidad es requerida');
        setLoading(false);
        return;
      }

      if (new Date(fechaInicio) >= new Date(fechaCaducidad)) {
        setError('La fecha de caducidad debe ser posterior a la de inicio');
        setLoading(false);
        return;
      }

      // Crear evento
      const nuevoEvento: Event = {
        id: `evento-${Date.now()}`,
        nombre: nombre.trim(),
        fechaInicio,
        fechaCaducidad,
        descripcion: descripcion.trim(),
        archivos,
        fechaRegistro: new Date().toLocaleDateString('es-BO'),
      };

      addEvent(nuevoEvento);

      // Limpiar formulario
      setNombre('');
      setFechaInicio('');
      setFechaCaducidad('');
      setDescripcion('');
      setArchivos([]);
      onOpenChange(false);
    } catch (err) {
      setError('Error al registrar el evento. Intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">
            Registrar Nuevo Evento
          </DialogTitle>
          <DialogDescription>
            Crea un nuevo evento con fecha de inicio, caducidad y archivos adjuntos
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Nombre del Evento *
            </label>
            <Input
              type="text"
              placeholder="Ej: Conferencia de Ingeniería 2026"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Descripción (opcional)
            </label>
            <textarea
              placeholder="Describe brevemente el evento..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-secondary/50 border border-primary/20 rounded-md text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Fecha de Inicio *
              </label>
              <Input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Fecha de Caducidad *
              </label>
              <Input
                type="date"
                value={fechaCaducidad}
                onChange={(e) => setFechaCaducidad(e.target.value)}
                className="bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary"
              />
            </div>
          </div>

          {/* Upload de Archivos */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">
              Archivos (PDF, JPG, PNG, SVG)
            </label>

            {/* Área de Drop */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all"
            >
              <Upload className="w-8 h-8 text-primary/60 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">
                Haz clic o arrastra archivos
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Máximo 10MB por archivo
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.svg"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Lista de Archivos */}
            {archivos.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Archivos ({archivos.length})
                </p>
                {archivos.map((archivo) => (
                  <div
                    key={archivo.id}
                    className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg border border-primary/10"
                  >
                    <File className="w-5 h-5 text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {archivo.nombre}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(archivo.tamaño / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(archivo.id)}
                      className="p-1 hover:bg-destructive/20 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80"
            >
              {loading ? 'Registrando...' : 'Registrar Evento'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
