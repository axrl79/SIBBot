'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface Requirement {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaCaducidad: string | 'nunca';
  archivos: Array<{
    nombre: string;
    tipo: string;
    url: string;
  }>;
  fechaCreacion: string;
}

interface RequirementsContextType {
  requirements: Requirement[];
  loading: boolean;
  addRequirement: (requirement: Omit<Requirement, 'id' | 'fechaCreacion'>) => Promise<void>;
  updateRequirement: (id: string, requirement: Omit<Requirement, 'id' | 'fechaCreacion'>) => Promise<void>;
  deleteRequirement: (id: string) => Promise<void>;
  refreshRequirements: () => Promise<void>;
}

const RequirementsContext = createContext<RequirementsContextType | undefined>(undefined);

interface ApiRequirementFile {
  id: string;
  nombre: string;
  tipo: string;
  url: string;
}

interface ApiRequirement {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaCaducidad: string | 'nunca';
  duracionPermanente?: boolean;
  archivos: ApiRequirementFile[];
  fechaRegistro: string;
}

function mapApiRequirement(requirement: ApiRequirement): Requirement {
  return {
    id: requirement.id,
    nombre: requirement.nombre,
    fechaInicio: requirement.fechaInicio,
    fechaCaducidad: requirement.fechaCaducidad,
    fechaCreacion: new Date(requirement.fechaRegistro).toLocaleDateString('es-BO'),
    archivos: requirement.archivos.map((file) => ({
      nombre: file.nombre,
      tipo: file.tipo,
      url: file.url,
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
    // Ignorado para retornar mensaje por defecto.
  }

  return fallbackMessage;
}

export function RequirementsProvider({ children }: { children: React.ReactNode }) {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshRequirements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/requirements', { cache: 'no-store' });

      if (!response.ok) {
        const message = await parseApiError(response, 'No se pudieron cargar los requisitos');
        throw new Error(message);
      }

      const payload = (await response.json()) as { requirements: ApiRequirement[] };
      setRequirements(payload.requirements.map(mapApiRequirement));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshRequirements();
  }, [refreshRequirements]);

  const addRequirement = useCallback(
    async (requirement: Omit<Requirement, 'id' | 'fechaCreacion'>) => {
      const response = await fetch('/api/requirements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...requirement,
          duracionPermanente: requirement.fechaCaducidad === 'nunca',
        }),
      });

      if (!response.ok) {
        const message = await parseApiError(response, 'No se pudo crear el requisito');
        throw new Error(message);
      }

      const payload = (await response.json()) as { requirement: ApiRequirement };
      const newRequirement = mapApiRequirement(payload.requirement);
      setRequirements((prev) => [newRequirement, ...prev]);
    },
    []
  );

  const updateRequirement = useCallback(
    async (id: string, requirement: Omit<Requirement, 'id' | 'fechaCreacion'>) => {
      const response = await fetch(`/api/requirements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...requirement,
          duracionPermanente: requirement.fechaCaducidad === 'nunca',
        }),
      });

      if (!response.ok) {
        const message = await parseApiError(response, 'No se pudo actualizar el requisito');
        throw new Error(message);
      }

      const payload = (await response.json()) as { requirement: ApiRequirement };
      const updatedRequirement = mapApiRequirement(payload.requirement);

      setRequirements((prev) =>
        prev.map((req) => (req.id === id ? updatedRequirement : req))
      );
    },
    []
  );

  const deleteRequirement = useCallback(async (id: string) => {
    const response = await fetch(`/api/requirements/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const message = await parseApiError(response, 'No se pudo eliminar el requisito');
      throw new Error(message);
    }

    setRequirements((prev) => prev.filter((req) => req.id !== id));
  }, []);

  return (
    <RequirementsContext.Provider
      value={{ requirements, loading, addRequirement, updateRequirement, deleteRequirement, refreshRequirements }}
    >
      {children}
    </RequirementsContext.Provider>
  );
}

export function useRequirements() {
  const context = useContext(RequirementsContext);
  if (!context) {
    throw new Error('useRequirements debe ser usado dentro de RequirementsProvider');
  }
  return context;
}
