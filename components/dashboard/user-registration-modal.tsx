'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Upload, Eye, EyeOff } from 'lucide-react';
import { useUsers } from '@/context/users-context';
import Image from 'next/image';

interface UserRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserRegistrationModal({ open, onOpenChange }: UserRegistrationModalProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    correo: '',
    password: '',
    confirmarPassword: '',
    foto: null as File | null,
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { addUser } = useUsers();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, foto: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      setError('El nombre es requerido');
      return false;
    }
    if (!formData.apellidoPaterno.trim()) {
      setError('El apellido paterno es requerido');
      return false;
    }
    if (!formData.apellidoMaterno.trim()) {
      setError('El apellido materno es requerido');
      return false;
    }
    if (!formData.correo.includes('@')) {
      setError('Por favor ingresa un correo válido');
      return false;
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (formData.password !== formData.confirmarPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (!validateForm()) {
        return;
      }

      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));

      await addUser({
        nombre: formData.nombre,
        apellidoPaterno: formData.apellidoPaterno,
        apellidoMaterno: formData.apellidoMaterno,
        correo: formData.correo,
        password: formData.password,
        fotoPerfil: photoPreview || null,
      });

      setFormData({
        nombre: '',
        apellidoPaterno: '',
        apellidoMaterno: '',
        correo: '',
        password: '',
        confirmarPassword: '',
        foto: null,
      });
      setPhotoPreview('');
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar el usuario';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Registrar Nuevo Miembro
          </DialogTitle>
          <DialogDescription>
            Completa el formulario para registrar un nuevo miembro de la SIB
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Photo Upload */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              {photoPreview ? (
                <Image
                  src={photoPreview}
                  alt="Preview"
                  width={120}
                  height={120}
                  className="rounded-full object-cover border-4 border-primary/20"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-secondary/20 border-2 border-dashed border-primary/30 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
            </div>
            <Label htmlFor="foto" className="cursor-pointer">
              <span className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium">
                Subir Foto
              </span>
              <input
                id="foto"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </Label>
            <p className="text-xs text-muted-foreground">JPG, PNG - Max 5MB</p>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nombre */}
            <div className="space-y-2">
              <Label htmlFor="nombre" className="text-sm font-medium">
                Nombre
              </Label>
              <Input
                id="nombre"
                name="nombre"
                placeholder="Juan"
                value={formData.nombre}
                onChange={handleInputChange}
                className="border-primary/20 focus:border-primary"
              />
            </div>

            {/* Apellido Paterno */}
            <div className="space-y-2">
              <Label htmlFor="apellidoPaterno" className="text-sm font-medium">
                Apellido Paterno
              </Label>
              <Input
                id="apellidoPaterno"
                name="apellidoPaterno"
                placeholder="García"
                value={formData.apellidoPaterno}
                onChange={handleInputChange}
                className="border-primary/20 focus:border-primary"
              />
            </div>

            {/* Apellido Materno */}
            <div className="space-y-2">
              <Label htmlFor="apellidoMaterno" className="text-sm font-medium">
                Apellido Materno
              </Label>
              <Input
                id="apellidoMaterno"
                name="apellidoMaterno"
                placeholder="López"
                value={formData.apellidoMaterno}
                onChange={handleInputChange}
                className="border-primary/20 focus:border-primary"
              />
            </div>

            {/* Correo */}
            <div className="space-y-2">
              <Label htmlFor="correo" className="text-sm font-medium">
                Correo Electrónico
              </Label>
              <Input
                id="correo"
                name="correo"
                type="email"
                placeholder="juan.garcia@example.com"
                value={formData.correo}
                onChange={handleInputChange}
                className="border-primary/20 focus:border-primary"
              />
            </div>

            {/* Contraseña */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="border-primary/20 focus:border-primary pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirmar Contraseña */}
            <div className="space-y-2">
              <Label htmlFor="confirmarPassword" className="text-sm font-medium">
                Confirmar Contraseña
              </Label>
              <div className="relative">
                <Input
                  id="confirmarPassword"
                  name="confirmarPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.confirmarPassword}
                  onChange={handleInputChange}
                  className="border-primary/20 focus:border-primary pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {loading ? 'Registrando...' : 'Registrar Miembro'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
