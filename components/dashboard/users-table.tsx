'use client';

import { type User, useUsers } from '@/context/users-context';
import Image from 'next/image';
import { Mail, Calendar, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UsersTableProps {
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
}

export function UsersTable({ onEditUser, onDeleteUser }: UsersTableProps) {
  const { users } = useUsers();

  if (users.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="mb-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">👥</span>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Sin miembros registrados
        </h3>
        <p className="text-muted-foreground text-sm">
          Los nuevos miembros aparecerán aquí cuando se registren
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
              Perfil
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Nombre Completo
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Correo Electrónico
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">
              Fecha de Registro
            </th>
            <th className="text-right px-6 py-4 text-sm font-semibold text-foreground">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-border/50 hover:bg-primary/5 transition-all duration-200 group"
            >
              {/* Foto de Perfil */}
              <td className="px-6 py-4">
                <div className="flex items-center justify-start">
                  {user.fotoPerfil ? (
                    <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                      <Image
                        src={user.fotoPerfil}
                        alt={user.nombre}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-sm font-bold text-primary ring-2 ring-primary/20">
                      {user.nombre[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </td>

              {/* Nombre Completo */}
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {user.nombre} {user.apellidoPaterno}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {user.apellidoMaterno}
                  </span>
                </div>
              </td>

              {/* Correo */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary/60 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {user.correo}
                  </span>
                </div>
              </td>

              {/* Fecha de Registro */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary/60 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {user.fechaRegistro}
                  </span>
                </div>
              </td>

              <td className="px-6 py-4">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditUser(user)}
                  >
                    <Pencil className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteUser(user)}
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
