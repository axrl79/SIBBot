'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut, Users, Calendar, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UsersTab } from '@/components/dashboard/users-tab';
import { EventsTab } from '@/components/dashboard/events-tab';
import { RequirementsTab } from '@/components/dashboard/requirements-tab';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  if (!mounted || !isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">SIB Dashboard</h1>
            <p className="text-primary-foreground/80 text-sm mt-1">
              Bienvenido, {user?.email}
            </p>
          </div>
          <Button
            onClick={handleLogout}
            className="w-full sm:w-auto bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
        <Card className="shadow-lg border-primary/10">
          <div className="p-4 sm:p-6">
            <Tabs defaultValue="usuarios" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4 sm:mb-6 h-auto gap-1 p-1">
                <TabsTrigger value="usuarios" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Usuarios</span>
                </TabsTrigger>
                <TabsTrigger value="eventos" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="hidden sm:inline">Eventos</span>
                </TabsTrigger>
                <TabsTrigger value="requisitos" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Requisitos</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="usuarios" className="mt-4">
                <UsersTab />
              </TabsContent>

              <TabsContent value="eventos" className="mt-4">
                <EventsTab />
              </TabsContent>

              <TabsContent value="requisitos" className="mt-4">
                <RequirementsTab />
              </TabsContent>
            </Tabs>
          </div>
        </Card>
      </main>
    </div>
  );
}
