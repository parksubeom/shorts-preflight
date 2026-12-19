import createNextIntlPlugin from 'next-intl/plugin'

import type { NextConfig } from 'next'

// Points next-intl at the request config (see src/shared/config/i18n/request.ts).
const withNextIntl = createNextIntlPlugin('./src/shared/config/i18n/request.ts')

const nextConfig: NextConfig = {
  // create-next-app 16.5 defaults, kept: Tailwind v4 runs through the Turbopack loader
  // (no postcss.config), plus Cache Components and partial prefetching.
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default withNextIntl(nextConfig)
