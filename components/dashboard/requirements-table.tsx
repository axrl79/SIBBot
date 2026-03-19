'use client';

import { useState } from 'react';
import { useRequirements } from '@/context/requirements-context';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, FileText, Calendar, AlertCircle } from 'lucide-react';

interface RequirementsTableProps {
  onEdit: (id: string) => void;
}

export function RequirementsTable({ onEdit }: RequirementsTableProps) {
  const { requirements, deleteRequirement } = useRequirements();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await deleteRequirement(id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'No se pudo eliminar el requisito');
    } finally {
      setDeletingId(null);
    }
  };

  if (requirements.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="mb-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">📋</span>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Sin requisitos registrados
        </h3>
        <p className="text-muted-foreground text-sm">
          Los nuevos requisitos aparecerán aquí cuando se registren
        </p>
      </div>
    );
  }

  const getStatusBadge = (fechaCaducidad: string | 'nunca') => {
    if (fechaCaducidad === 'nunca') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-700 border border-green-500/20">
          Permanente
        </span>
      );
    }

    const caducidad = new Date(fechaCaducidad);
    const hoy = new Date();
    const diasRestantes = Math.ceil((caducidad.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

    if (diasRestantes < 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-700 border border-red-500/20">
          Vencido
        </span>
      );
    } else if (diasRestantes <= 30) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-700 border border-yellow-500/20">
          Por vencer
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-700 border border-blue-500/20">
          Vigente
        </span>
      );
    }
  };

  const formatDate = (value: string | 'nunca') => {
    if (value === 'nunca') return 'Nunca';
    return new Date(value).toLocaleDateString('es-BO');
  };

  return (
    <div>
      {deleteError && (
        <div className="m-4 flex items-center gap-2 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
          <AlertCircle className="w-4 h-4" />
          {deleteError}
        </div>
      )}

      <div className="space-y-3 p-3 sm:hidden">
        {requirements.map((requirement) => (
          <div key={requirement.id} className="rounded-lg border border-border bg-card p-3 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground wrap-break-word">{requirement.nombre}</h3>
              {getStatusBadge(requirement.fechaCaducidad)}
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>Inicio: {formatDate(requirement.fechaInicio)}</p>
              <p>Caducidad: {formatDate(requirement.fechaCaducidad)}</p>
              <p>Archivos: {requirement.archivos.length}</p>
            </div>

            {requirement.archivos.length > 0 && (
              <div className="space-y-1">
                {requirement.archivos.map((file, fileIndex) => (
                  <a
                    key={`${requirement.id}-${file.url}-${fileIndex}`}
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary hover:underline block truncate"
                    title={file.nombre}
                  >
                    {file.nombre}
                  </a>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(requirement.id)}
                className="gap-1"
              >
                <Edit2 className="w-4 h-4" />
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => void handleDelete(requirement.id)}
                disabled={deletingId === requirement.id}
                className="gap-1"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden sm:block overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-primary/10 bg-primary/5">
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Requisito
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Inicio
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Caducidad
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Archivos
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Estado
            </th>
            <th className="text-right px-6 py-4 text-sm font-semibold text-foreground">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {requirements.map((requirement) => (
            <tr
              key={requirement.id}
              className="border-b border-border/50 hover:bg-primary/5 transition-all duration-200 group"
            >
              <td className="px-6 py-4">
                <span className="text-sm font-semibold text-foreground">
                  {requirement.nombre}
                </span>
              </td>

              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary/60 shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {new Date(requirement.fechaInicio).toLocaleDateString('es-BO')}
                  </span>
                </div>
              </td>

              <td className="px-6 py-4">
                <span className="text-sm text-muted-foreground">
                  {formatDate(requirement.fechaCaducidad)}
                </span>
              </td>

              <td className="px-6 py-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary/60 shrink-0" />
                    <span className="text-sm text-muted-foreground">
                      {requirement.archivos.length} archivo{requirement.archivos.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {requirement.archivos.length > 0 && (
                    <div className="space-y-1">
                      {requirement.archivos.map((file, fileIndex) => (
                        <div key={`${requirement.id}-${file.url}-${fileIndex}`} className="text-xs">
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary hover:underline truncate block"
                            title={file.nombre}
                          >
                            {file.nombre}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </td>

              <td className="px-6 py-4">
                {getStatusBadge(requirement.fechaCaducidad)}
              </td>

              <td className="px-6 py-4">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(requirement.id)}
                    className="hover:bg-blue-500/10 hover:text-blue-600"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleDelete(requirement.id)}
                    className="hover:bg-red-500/10 hover:text-red-600"
                    disabled={deletingId === requirement.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
