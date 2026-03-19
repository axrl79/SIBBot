'use client';

import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, FileUp, X } from 'lucide-react';
import { useRequirements, Requirement } from '@/context/requirements-context';

interface RequirementRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRequirement?: Requirement | null;
}

const ALLOWED_FORMATS = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.svg'];

type ExistingFile = {
  nombre: string;
  tipo: string;
  url: string;
};

export function RequirementRegistrationModal({
  open,
  onOpenChange,
  editingRequirement,
}: RequirementRegistrationModalProps) {
  const { addRequirement, updateRequirement } = useRequirements();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    nombre: '',
    fechaInicio: '',
    fechaCaducidad: '',
    duracionPermanente: true,
  });

  const [existingFiles, setExistingFiles] = useState<ExistingFile[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Cargar datos si estamos editando
  useEffect(() => {
    if (editingRequirement && open) {
      setFormData({
        nombre: editingRequirement.nombre,
        fechaInicio: editingRequirement.fechaInicio,
        fechaCaducidad: editingRequirement.fechaCaducidad === 'nunca' ? '' : editingRequirement.fechaCaducidad,
        duracionPermanente: editingRequirement.fechaCaducidad === 'nunca',
      });
      setExistingFiles(editingRequirement.archivos);
      setNewFiles([]);
    } else if (open) {
      setFormData({
        nombre: '',
        fechaInicio: '',
        fechaCaducidad: '',
        duracionPermanente: true,
      });
      setExistingFiles([]);
      setNewFiles([]);
    }
    setErrors({});
  }, [editingRequirement, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }
    if (!formData.fechaInicio) {
      newErrors.fechaInicio = 'La fecha de inicio es requerida';
    }
    if (!formData.duracionPermanente && !formData.fechaCaducidad) {
      newErrors.fechaCaducidad = 'La fecha de caducidad es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    const validFiles: File[] = [];
    Array.from(files).forEach((file) => {
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

      if (!ALLOWED_FORMATS.includes(file.type) && !ALLOWED_EXTENSIONS.includes(fileExtension)) {
        setErrors((prev) => ({
          ...prev,
          archivos: 'Solo se permiten archivos PDF, JPG, PNG y SVG',
        }));
        return;
      }

      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      setNewFiles((prev) => [...prev, ...validFiles]);
      setErrors((prev) => {
        if (!prev.archivos) return prev;
        const next = { ...prev };
        delete next.archivos;
        return next;
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeExistingFile = (index: number) => {
    setExistingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFileToBlob = async (file: File): Promise<ExistingFile> => {
    const form = new FormData();
    form.append('file', file);
    form.append('folder', 'requirements');

    const response = await fetch('/api/uploads', {
      method: 'POST',
      body: form,
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new Error(payload?.message ?? `No se pudo subir ${file.name}`);
    }

    const payload = (await response.json()) as {
      nombre: string;
      tipo: string;
      url: string;
    };

    return {
      nombre: payload.nombre,
      tipo: payload.tipo || file.type || 'application/octet-stream',
      url: payload.url,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const uploadedNewFiles = await Promise.all(newFiles.map((file) => uploadFileToBlob(file)));
      const allFiles = [...existingFiles, ...uploadedNewFiles];

      const requirementData = {
        nombre: formData.nombre,
        fechaInicio: formData.fechaInicio,
        fechaCaducidad: formData.duracionPermanente ? 'nunca' : formData.fechaCaducidad,
        archivos: allFiles,
      };

      if (editingRequirement) {
        await updateRequirement(editingRequirement.id, requirementData);
      } else {
        await addRequirement(requirementData);
      }

      setFormData({
        nombre: '',
        fechaInicio: '',
        fechaCaducidad: '',
        duracionPermanente: true,
      });
      setExistingFiles([]);
      setNewFiles([]);
      onOpenChange(false);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general: error instanceof Error ? error.message : 'No se pudo guardar el requisito',
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">
            {editingRequirement ? 'Editar Requisito' : 'Crear Nuevo Requisito'}
          </DialogTitle>
          <DialogDescription className="text-sm">
            Registra un nuevo requisito con sus fechas y documentos asociados
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && (
            <div className="flex items-center gap-2 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
              <AlertCircle className="w-4 h-4" />
              {errors.general}
            </div>
          )}

          {/* Nombre del Requisito */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Nombre del Requisito
            </label>
            <Input
              type="text"
              placeholder="Ej: Certificado de Afiliación"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              className={errors.nombre ? 'border-red-500' : ''}
            />
            {errors.nombre && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <AlertCircle className="w-4 h-4" />
                {errors.nombre}
              </div>
            )}
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Fecha de Inicio
              </label>
              <Input
                type="date"
                value={formData.fechaInicio}
                onChange={(e) =>
                  setFormData({ ...formData, fechaInicio: e.target.value })
                }
                className={errors.fechaInicio ? 'border-red-500' : ''}
              />
              {errors.fechaInicio && (
                <div className="flex items-center gap-2 text-sm text-red-500">
                  <AlertCircle className="w-4 h-4" />
                  {errors.fechaInicio}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Fecha de Caducidad
              </label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="duracionPermanente"
                    checked={formData.duracionPermanente}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        duracionPermanente: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded"
                  />
                  <label
                    htmlFor="duracionPermanente"
                    className="text-sm text-muted-foreground cursor-pointer"
                  >
                    Nunca caduca
                  </label>
                </div>
                {!formData.duracionPermanente && (
                  <Input
                    type="date"
                    value={formData.fechaCaducidad}
                    onChange={(e) =>
                      setFormData({ ...formData, fechaCaducidad: e.target.value })
                    }
                    className={errors.fechaCaducidad ? 'border-red-500' : ''}
                  />
                )}
                {errors.fechaCaducidad && (
                  <div className="flex items-center gap-2 text-sm text-red-500">
                    <AlertCircle className="w-4 h-4" />
                    {errors.fechaCaducidad}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Carga de Archivos */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Archivos (PDF, JPG, PNG, SVG)
            </label>
            <div className="border-2 border-dashed border-primary/30 rounded-lg p-4 sm:p-6 hover:border-primary/50 transition-colors cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.svg"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center w-full gap-2 text-center"
              >
                <FileUp className="w-6 h-6 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  Haz clic para seleccionar archivos
                </span>
                <span className="text-xs text-muted-foreground">
                  Formatos soportados: PDF, JPG, PNG, SVG
                </span>
              </button>
            </div>

            {errors.archivos && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <AlertCircle className="w-4 h-4" />
                {errors.archivos}
              </div>
            )}

            {/* Archivos Cargados */}
            {(existingFiles.length > 0 || newFiles.length > 0) && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Archivos listos ({existingFiles.length + newFiles.length})
                </p>
                <div className="space-y-2">
                  {existingFiles.map((file, index) => (
                    <div
                      key={`existing-${index}`}
                      className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg p-3"
                    >
                      <div className="min-w-0">
                        <span className="text-sm text-foreground truncate block">{file.nombre}</span>
                        <span className="text-xs text-muted-foreground">Subido</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExistingFile(index)}
                        className="shrink-0 p-1 hover:bg-red-500/20 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  ))}

                  {newFiles.map((file, index) => (
                    <div
                      key={`new-${index}-${file.name}`}
                      className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg p-3"
                    >
                      <div className="min-w-0">
                        <span className="text-sm text-foreground truncate block">{file.name}</span>
                        <span className="text-xs text-muted-foreground">Pendiente de subir</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeNewFile(index)}
                        className="shrink-0 p-1 hover:bg-red-500/20 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Botones */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground"
            >
              {loading ? 'Guardando...' : editingRequirement ? 'Actualizar' : 'Crear Requisito'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
