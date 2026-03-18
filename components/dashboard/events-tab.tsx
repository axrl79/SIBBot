'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { EventRegistrationModal } from './event-registration-modal';
import { EventEditModal } from './event-edit-modal';
import { EventDeleteModal } from './event-delete-modal';
import { EventsTable } from './events-table';
import { type Event, useEvents } from '@/context/events-context';

export function EventsTab() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const { events, loading } = useEvents();

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setEditModalOpen(true);
  };

  const handleDeleteEvent = (event: Event) => {
    setSelectedEvent(event);
    setDeleteModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header con botón */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-1">
            Gestión de Eventos
          </h2>
          <p className="text-muted-foreground text-sm">
            Total de eventos: <span className="font-semibold text-primary">{events.length}</span>
          </p>
        </div>
        <Button
          onClick={() => setCreateModalOpen(true)}
          className="bg-linear-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Calendar className="w-5 h-5" />
          Crear Evento
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-linear-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 hover:border-primary/40 transition-colors">
          <p className="text-xs font-medium text-muted-foreground mb-1">Eventos Totales</p>
          <p className="text-3xl font-bold text-primary">{events.length}</p>
        </div>
        <div className="bg-linear-to-br from-secondary/5 to-secondary/10 border border-secondary/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Próximos</p>
          <p className="text-3xl font-bold text-secondary">
            {events.filter((e) => new Date(e.fechaInicio) > new Date()).length}
          </p>
        </div>
        <div className="bg-linear-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Vencidos</p>
          <p className="text-3xl font-bold text-accent">
            {events.filter((e) => new Date(e.fechaCaducidad) < new Date()).length}
          </p>
        </div>
      </div>

      {/* Tabla de Eventos */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Cargando eventos...</div>
        ) : (
          <EventsTable onEditEvent={handleEditEvent} onDeleteEvent={handleDeleteEvent} />
        )}
      </div>

      <EventRegistrationModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      <EventEditModal open={editModalOpen} onOpenChange={setEditModalOpen} event={selectedEvent} />
      <EventDeleteModal open={deleteModalOpen} onOpenChange={setDeleteModalOpen} event={selectedEvent} />
    </div>
  );
}
