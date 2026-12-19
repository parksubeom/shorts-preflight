import { defineRouting } from 'next-intl/routing'

// Locale routing config, shared by the proxy and the navigation helpers.
// Default `ko`, fallback `en` (rules/next/i18n). ja and en carry the H2 demand test.
export const routing = defineRouting({
  locales: ['ko', 'ja', 'en'],
  defaultLocale: 'ko',
})
