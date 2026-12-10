import type { Metadata } from 'next'
import { SampleFunnelSection } from '@/components/research/SampleFunnelSection'
import { PictogramSection } from '@/components/research/PictogramSection'
import { MarketCapacitySection } from '@/components/research/MarketCapacitySection'
import { AcademicMarketDeepDive } from '@/components/research/AcademicMarketDeepDive'
import { MacroAndCompetitorsSection } from '@/components/research/MacroAndCompetitorsSection'

export const metadata: Metadata = {
  title: 'Исследование и рынок',
  description:
    'Первичный опрос учащихся Минска (N = 115 → 48), пиктограммы IBM SPSS, ёмкость рынка TAM/SAM/SOM в деньгах и людях, сезонность, сегменты А/Б, 2D-карта позиционирования и сравнение конкурентов.',
}

export default function ResearchPage() {
  return (
    <>
      <SampleFunnelSection />
      <PictogramSection />
      <MarketCapacitySection />
      <AcademicMarketDeepDive />
      <MacroAndCompetitorsSection />
    </>
  )
}
