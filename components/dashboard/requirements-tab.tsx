'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { RequirementRegistrationModal } from './requirement-registration-modal';
import { RequirementsTable } from './requirements-table';
import { useRequirements } from '@/context/requirements-context';

export function RequirementsTab() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { requirements, loading } = useRequirements();

  const editingRequirement = editingId
    ? requirements.find((r) => r.id === editingId)
    : null;

  const handleEdit = (id: string) => {
    setEditingId(id);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setEditingId(null);
    setModalOpen(false);
  };

  const permanentes = requirements.filter(
    (r) => r.fechaCaducidad === 'nunca'
  ).length;

  const vigentes = requirements.filter((r) => {
    if (r.fechaCaducidad === 'nunca') return true;
    return new Date(r.fechaCaducidad) > new Date();
  }).length;

  const vencidos = requirements.filter(
    (r) => r.fechaCaducidad !== 'nunca' && new Date(r.fechaCaducidad) < new Date()
  ).length;

  return (
    <div className="space-y-6">
      {/* Header con botón */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
            Gestión de Requisitos
          </h2>
          <p className="text-muted-foreground text-sm">
            Total de requisitos: <span className="font-semibold text-primary">{requirements.length}</span>
          </p>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          className="w-full sm:w-auto bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground gap-2 shadow-lg hover:shadow-xl transition-all"
        >
          <FileText className="w-5 h-5" />
          Crear Requisito
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 hover:border-primary/40 transition-colors">
          <p className="text-xs font-medium text-muted-foreground mb-1">Permanentes</p>
          <p className="text-3xl font-bold text-primary">{permanentes}</p>
        </div>
        <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 border border-secondary/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Vigentes</p>
          <p className="text-3xl font-bold text-secondary">{vigentes}</p>
        </div>
        <div className="bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Vencidos</p>
          <p className="text-3xl font-bold text-accent">{vencidos}</p>
        </div>
      </div>

      {/* Tabla de Requisitos */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Cargando requisitos...</div>
        ) : (
          <RequirementsTable onEdit={handleEdit} />
        )}
      </div>

      {/* Modal de Registro/Edición */}
      <RequirementRegistrationModal
        open={modalOpen}
        onOpenChange={handleModalClose}
        editingRequirement={editingRequirement || undefined}
      />
    </div>
  );
}
