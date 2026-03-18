'use client';

import { type Event, useEvents } from '@/context/events-context';
import { Calendar, FileText, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EventsTableProps {
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (event: Event) => void;
}

export function EventsTable({ onEditEvent, onDeleteEvent }: EventsTableProps) {
  const { events } = useEvents();

  if (events.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="mb-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">📅</span>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Sin eventos registrados
        </h3>
        <p className="text-muted-foreground text-sm">
          Los nuevos eventos aparecerán aquí cuando se registren
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-primary/10 bg-primary/5">
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Nombre del Evento
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Fecha de Inicio
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Fecha de Caducidad
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Archivos
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((evento) => (
            <tr
              key={evento.id}
              className="border-b border-border/50 hover:bg-primary/5 transition-all duration-200 group"
            >
              {/* Nombre */}
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {evento.nombre}
                  </span>
                  {evento.descripcion && (
                    <span className="text-xs text-muted-foreground mt-1">
                      {evento.descripcion}
                    </span>
                  )}
                </div>
              </td>

              {/* Fecha Inicio */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary/60 shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {new Date(evento.fechaInicio).toLocaleDateString('es-BO')}
                  </span>
                </div>
              </td>

              {/* Fecha Caducidad */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary/60 shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {new Date(evento.fechaCaducidad).toLocaleDateString('es-BO')}
                  </span>
                </div>
              </td>

              {/* Archivos */}
              <td className="px-6 py-4">
                {evento.archivos.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary/60" />
                      <span className="text-sm font-medium text-primary">
                        {evento.archivos.length} archivo{evento.archivos.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {evento.archivos.map((archivo) => (
                        <a
                          key={archivo.id}
                          href={archivo.url}
                          download={archivo.nombre}
                          className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-2 py-1 rounded transition-colors"
                        >
                          {archivo.tipo.toUpperCase()}
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Sin archivos</span>
                )}
              </td>

              {/* Acciones */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    onClick={() => onEditEvent(evento)}
                    size="sm"
                    variant="outline"
                  >
                    <Pencil className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    onClick={() => onDeleteEvent(evento)}
                    size="sm"
                    variant="destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
