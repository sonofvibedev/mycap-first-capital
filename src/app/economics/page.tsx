import type { Metadata } from 'next'
import { PilotModelExplorer } from '@/components/economics/PilotModelExplorer'
import { PilotFunnelAndBudget } from '@/components/economics/PilotFunnelAndBudget'
import { QualityKpisSection } from '@/components/economics/QualityKpisSection'

export const metadata: Metadata = {
  title: 'Экономика и модель на 60 месяцев',
  description:
    'Интерактивная финансовая модель MyCap на 60 месяцев (Осторожный, Базовый, Рост) с 14 редактируемыми допущениями, смета пилота 10 114 BYN (CAC 48,16 BYN), KPI качества D30 и стоп-критерии.',
}

export default function EconomicsPage() {
  return (
    <>
      <PilotModelExplorer />
      <PilotFunnelAndBudget />
      <QualityKpisSection />
    </>
  )
}
