import type { Metadata } from 'next'
import { SevenPInteractive } from '@/components/marketing/SevenPInteractive'
import { ServiceBlueprintSection } from '@/components/marketing/ServiceBlueprintSection'
import { ChannelsAndAdPostSection } from '@/components/marketing/ChannelsAndAdPostSection'
import { AbcParetoSection } from '@/components/marketing/AbcParetoSection'
import { EcosystemSwotPestSection } from '@/components/marketing/EcosystemSwotPestSection'

export const metadata: Metadata = {
  title: 'Маркетинг, 7P и ABC-анализ',
  description:
    'Комплекс 7P, 5-шаговый Service Blueprint, каналы продвижения Q27 и пост для студчата, интерактивный ABC-анализ бонусов (Парето), экосистема партнёров, SWOT и PEST.',
}

export default function MarketingPage() {
  return (
    <>
      <SevenPInteractive />
      <ServiceBlueprintSection />
      <ChannelsAndAdPostSection />
      <AbcParetoSection />
      <EcosystemSwotPestSection />
    </>
  )
}
