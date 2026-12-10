import type { Metadata } from 'next'
import { SevenPInteractive } from '@/components/marketing/SevenPInteractive'
import { AcademicMarketingBlocks } from '@/components/marketing/AcademicMarketingBlocks'
import { ServiceBlueprintSection } from '@/components/marketing/ServiceBlueprintSection'
import { ChannelsAndAdPostSection } from '@/components/marketing/ChannelsAndAdPostSection'
import { AbcParetoSection } from '@/components/marketing/AbcParetoSection'
import { EcosystemSwotPestSection } from '@/components/marketing/EcosystemSwotPestSection'

export const metadata: Metadata = {
  title: 'Маркетинг, 7P, РК и PESTEL',
  description:
    'Комплекс 7P, 4 свойства услуги (4 I), брендинг, матрица Котлера 2×2, выбор канала Place, рекламная кампания (SMART, ИМК, AIDA, 4 носителя, медиакалендарь), Service Blueprint с точками сбоя F1–F3, ABC-анализ, SWOT и PESTEL.',
}

export default function MarketingPage() {
  return (
    <>
      <SevenPInteractive />
      <AcademicMarketingBlocks />
      <ServiceBlueprintSection />
      <ChannelsAndAdPostSection />
      <AbcParetoSection />
      <EcosystemSwotPestSection />
    </>
  )
}
