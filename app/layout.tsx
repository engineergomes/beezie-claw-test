import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { Header } from '@/components/header'
import { Providers } from './providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = { title: 'Claw | Beezie', description: 'Pull graded grails from the Beezie claw.' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Providers>
          <Header />
          {children}
        </Providers>
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
