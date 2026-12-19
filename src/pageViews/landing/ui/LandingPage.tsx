import { getTranslations } from 'next-intl/server'

// Placeholder until stage 6 builds the approved comp (.bumpist/comps/landing).
export async function LandingPage() {
  const t = await getTranslations()
  return (
    <main className="bg-bg text-fg grid min-h-dvh place-items-center">
      <h1 className="text-4xl font-bold">{t('common.appName')}</h1>
    </main>
  )
}
