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
import { type User, useUsers } from '@/context/users-context';

interface UserDeleteModalProps {
  open: boolean;
  user: User | null;
  onOpenChange: (open: boolean) => void;
}

export function UserDeleteModal({ open, user, onOpenChange }: UserDeleteModalProps) {
  const { deleteUser } = useUsers();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!user) {
      return;
    }

    try {
      setLoading(true);
      await deleteUser(user.id);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar Miembro</AlertDialogTitle>
          <AlertDialogDescription>
            Esta accion eliminara a {user?.nombre} {user?.apellidoPaterno} de forma permanente.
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
