'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

export interface EventFile {
  id: string;
  nombre: string;
  tipo: string;
  url: string;
  tamaño: number;
}

export interface Event {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaCaducidad: string;
  archivos: EventFile[];
  descripcion?: string;
  fechaRegistro: string;
}

interface EventsContextType {
  events: Event[];
  addEvent: (event: Event) => void;
  deleteEvent: (id: string) => void;
}

const EventsContext = createContext<EventsContextType | undefined>(undefined);

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);

  const addEvent = (event: Event) => {
    setEvents([...events, event]);
    // Aquí iría la persistencia en localStorage o una API
    localStorage.setItem('sib_events', JSON.stringify([...events, event]));
  };

  const deleteEvent = (id: string) => {
    const updated = events.filter((e) => e.id !== id);
    setEvents(updated);
    localStorage.setItem('sib_events', JSON.stringify(updated));
  };

  return (
    <EventsContext.Provider value={{ events, addEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error('useEvents debe ser usado dentro de EventsProvider');
  }
  return context;
}
