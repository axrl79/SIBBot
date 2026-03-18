'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';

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

export interface CreateEventInput {
  nombre: string;
  fechaInicio: string;
  fechaCaducidad: string;
  archivos: Omit<EventFile, 'id'>[];
  descripcion?: string;
}

export type UpdateEventInput = CreateEventInput;

interface EventsContextType {
  events: Event[];
  loading: boolean;
  addEvent: (event: CreateEventInput) => Promise<void>;
  updateEvent: (id: string, event: UpdateEventInput) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  refreshEvents: () => Promise<void>;
}

const EventsContext = createContext<EventsContextType | undefined>(undefined);

interface ApiEventFile {
  id: string;
  nombre: string;
  tipo: string;
  url: string;
  tamano: number;
}

interface ApiEvent {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaCaducidad: string;
  archivos: ApiEventFile[];
  descripcion?: string | null;
  fechaRegistro: string;
}

function mapApiEvent(event: ApiEvent): Event {
  return {
    ...event,
    fechaRegistro: new Date(event.fechaRegistro).toLocaleDateString('es-BO'),
    descripcion: event.descripcion ?? '',
    archivos: event.archivos.map((file) => ({
      id: file.id,
      nombre: file.nombre,
      tipo: file.tipo,
      url: file.url,
      tamaño: file.tamano,
    })),
  };
}

async function parseApiError(response: Response, fallbackMessage: string) {
  try {
    const payload = await response.json();
    if (payload?.message && typeof payload.message === 'string') {
      return payload.message;
    }
  } catch {
    // Ignorado: usar mensaje por defecto.
  }
  return fallbackMessage;
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/events', { cache: 'no-store' });

      if (!response.ok) {
        const message = await parseApiError(response, 'No se pudieron cargar los eventos');
        throw new Error(message);
      }

      const payload = (await response.json()) as { events: ApiEvent[] };
      setEvents(payload.events.map(mapApiEvent));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshEvents();
  }, [refreshEvents]);

  const addEvent = async (eventData: CreateEventInput) => {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...eventData,
        archivos: eventData.archivos.map((file) => ({
          nombre: file.nombre,
          tipo: file.tipo,
          url: file.url,
          tamano: file.tamaño,
        })),
      }),
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo crear el evento');
      throw new Error(message);
    }

    const payload = (await response.json()) as { event: ApiEvent };
    const created = mapApiEvent(payload.event);
    setEvents((prev) => [created, ...prev]);
  };

  const updateEvent = async (id: string, eventData: UpdateEventInput) => {
    const response = await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...eventData,
        archivos: eventData.archivos.map((file) => ({
          nombre: file.nombre,
          tipo: file.tipo,
          url: file.url,
          tamano: file.tamaño,
        })),
      }),
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo actualizar el evento');
      throw new Error(message);
    }

    const payload = (await response.json()) as { event: ApiEvent };
    const updated = mapApiEvent(payload.event);
    setEvents((prev) => prev.map((event) => (event.id === id ? updated : event)));
  };

  const deleteEvent = async (id: string) => {
    const response = await fetch(`/api/events/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo eliminar el evento');
      throw new Error(message);
    }

    setEvents((prev) => prev.filter((event) => event.id !== id));
  };

  return (
    <EventsContext.Provider value={{ events, loading, addEvent, updateEvent, deleteEvent, refreshEvents }}>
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
