import type { Metadata } from 'next'
import Script from 'next/script'
import { Providers } from '../components/providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka — Bookclub Jepara',
  description: 'Komunitas pembaca dan penulis di Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
