import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka Admin',
  description: 'Admin panel — Bookclub Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
