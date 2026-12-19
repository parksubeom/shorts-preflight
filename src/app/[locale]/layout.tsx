// Root layout, inside the [locale] segment so each language page is generated
// statically. Thin: <html> attributes, server messages, Providers
// (rules/next/project-structure, i18n). Screens live in src/pageViews/*.
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'

import { routing } from '@/shared/config/i18n/routing'

import { Providers } from '../providers'

import type { ReactNode } from 'react'

import '../globals.css'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  // Resolved on the server and handed to the client Providers (no client refetch).
  const messages = await getMessages()

  // design-mode: v0 ships the dark screen only, so data-mode is fixed.
  return (
    <html lang={locale} data-theme="preflight" data-mode="dark" data-profile="consumer">
      <body>
        <Providers locale={locale} messages={messages as Record<string, unknown>}>
          {children}
        </Providers>
      </body>
    </html>
  )
}
