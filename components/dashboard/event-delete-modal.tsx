'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { type Event, useEvents } from '@/context/events-context';

interface EventDeleteModalProps {
  open: boolean;
  event: Event | null;
  onOpenChange: (open: boolean) => void;
}

export function EventDeleteModal({ open, event, onOpenChange }: EventDeleteModalProps) {
  const { deleteEvent } = useEvents();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!event) {
      return;
    }

    try {
      setLoading(true);
      await deleteEvent(event.id);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar Evento</AlertDialogTitle>
          <AlertDialogDescription>
            Esta accion eliminara el evento {event?.nombre} junto con su relacion en base de datos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? 'Eliminando...' : 'Eliminar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
