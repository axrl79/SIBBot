'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface User {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  fotoPerfil: string | null;
  activo: boolean;
  fechaRegistro: string;
}

export interface CreateUserInput {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  password: string;
  fotoPerfil: string | null;
}

export interface UpdateUserInput {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  fotoPerfil: string | null;
  activo: boolean;
}

interface UsersContextType {
  users: User[];
  loading: boolean;
  addUser: (user: CreateUserInput) => Promise<void>;
  updateUser: (id: string, user: UpdateUserInput) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);

interface ApiUser {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  fotoPerfil: string | null;
  activo: boolean;
  fechaRegistro: string;
}

function mapApiUser(user: ApiUser): User {
  return {
    ...user,
    fechaRegistro: new Date(user.fechaRegistro).toLocaleDateString('es-ES'),
  };
}

async function parseApiError(response: Response, fallbackMessage: string) {
  try {
    const payload = await response.json();
    if (payload?.message && typeof payload.message === 'string') {
      return payload.message;
    }
  } catch {
    // Si falla el parseo, devolvemos mensaje por defecto.
  }
  return fallbackMessage;
}

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users', { cache: 'no-store' });

      if (!response.ok) {
        const message = await parseApiError(response, 'No se pudieron cargar los usuarios');
        throw new Error(message);
      }

      const payload = (await response.json()) as { users: ApiUser[] };
      setUsers(payload.users.map(mapApiUser));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUsers();
  }, [refreshUsers]);

  const addUser = async (userData: CreateUserInput) => {
    const response = await fetch('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo crear el usuario');
      throw new Error(message);
    }

    const payload = (await response.json()) as { user: ApiUser };
    const newUser = mapApiUser(payload.user);
    setUsers((prev) => [newUser, ...prev]);
  };

  const updateUser = async (id: string, userData: UpdateUserInput) => {
    const response = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo actualizar el usuario');
      throw new Error(message);
    }

    const payload = (await response.json()) as { user: ApiUser };
    const updatedUser = mapApiUser(payload.user);

    setUsers((prev) => prev.map((user) => (user.id === id ? updatedUser : user)));
  };

  const deleteUser = async (id: string) => {
    const response = await fetch(`/api/users/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo eliminar el usuario');
      throw new Error(message);
    }

    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  return (
    <UsersContext.Provider value={{ users, loading, addUser, updateUser, deleteUser, refreshUsers }}>
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UsersContext);
  if (!context) {
    throw new Error('useUsers debe usarse dentro de UsersProvider');
  }
  return context;
}
