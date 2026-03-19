import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/context/auth-context'
import { UsersProvider } from '@/context/users-context'
import { EventsProvider } from '@/context/events-context'
import { RequirementsProvider } from '@/context/requirements-context'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'SIB - Portal de Miembros',
  description: 'Sociedad de Ingenieros de Bolivia',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <AuthProvider>
          <UsersProvider>
            <EventsProvider>
              <RequirementsProvider>
                {children}
                <Analytics />
              </RequirementsProvider>
            </EventsProvider>
          </UsersProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
