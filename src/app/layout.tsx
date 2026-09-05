import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { QueryProvider } from '@/providers/query-provider'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

const title = 'Claw | Beezie'
const description =
  'Pull graded grails from the Beezie claw. Every pull is a statement piece, every grail secured with Brink’s and tokenized on Beezie.'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000',
  ),
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: 'Beezie',
    type: 'website',
    images: [{ url: '/images/og-claw-platinum.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@beezie',
    creator: '@beezie',
    title,
    description,
    images: ['/images/og-claw-platinum.webp'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before hydration; ignore just that. */}
      <body suppressHydrationWarning className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <QueryProvider>{children}</QueryProvider>
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
