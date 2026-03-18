'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { EventRegistrationModal } from './event-registration-modal';
import { EventsTable } from './events-table';
import { useEvents } from '@/context/events-context';

export function EventsTab() {
  const [modalOpen, setModalOpen] = useState(false);
  const { events } = useEvents();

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
          onClick={() => setModalOpen(true)}
          className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Calendar className="w-5 h-5" />
          Crear Evento
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 hover:border-primary/40 transition-colors">
          <p className="text-xs font-medium text-muted-foreground mb-1">Eventos Totales</p>
          <p className="text-3xl font-bold text-primary">{events.length}</p>
        </div>
        <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 border border-secondary/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Próximos</p>
          <p className="text-3xl font-bold text-secondary">
            {events.filter((e) => new Date(e.fechaInicio) > new Date()).length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Vencidos</p>
          <p className="text-3xl font-bold text-accent">
            {events.filter((e) => new Date(e.fechaCaducidad) < new Date()).length}
          </p>
        </div>
      </div>

      {/* Tabla de Eventos */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        <EventsTable />
      </div>

      {/* Modal de Registro */}
      <EventRegistrationModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
