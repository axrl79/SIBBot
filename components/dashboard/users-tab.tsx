'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { UserRegistrationModal } from './user-registration-modal';
import { UserEditModal } from './user-edit-modal';
import { UserDeleteModal } from './user-delete-modal';
import { UsersTable } from './users-table';
import { type User, useUsers } from '@/context/users-context';

export function UsersTab() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { users, loading } = useUsers();

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setDeleteModalOpen(true);
  };

  const activeUsers = users.filter((user) => user.activo).length;

  return (
    <div className="space-y-6">
      {/* Header con botón */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-1">
            Gestión de Miembros
          </h2>
          <p className="text-muted-foreground text-sm">
            Total de miembros registrados: <span className="font-semibold text-primary">{users.length}</span>
          </p>
        </div>
        <Button
          onClick={() => setCreateModalOpen(true)}
          className="bg-linear-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Registrar Miembro
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-linear-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 hover:border-primary/40 transition-colors">
          <p className="text-xs font-medium text-muted-foreground mb-1">Total Miembros</p>
          <p className="text-3xl font-bold text-primary">{users.length}</p>
        </div>
        <div className="bg-linear-to-br from-secondary/5 to-secondary/10 border border-secondary/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Activos</p>
          <p className="text-3xl font-bold text-secondary">{activeUsers}</p>
        </div>
        <div className="bg-linear-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Este Mes</p>
          <p className="text-3xl font-bold text-accent">+0</p>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Cargando miembros...</div>
        ) : (
          <UsersTable onEditUser={handleEditUser} onDeleteUser={handleDeleteUser} />
        )}
      </div>

      <UserRegistrationModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      <UserEditModal open={editModalOpen} onOpenChange={setEditModalOpen} user={selectedUser} />
      <UserDeleteModal open={deleteModalOpen} onOpenChange={setDeleteModalOpen} user={selectedUser} />
    </div>
  );
}
