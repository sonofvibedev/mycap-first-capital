import type { Metadata } from 'next'
import { SampleFunnelSection } from '@/components/research/SampleFunnelSection'
import { PictogramSection } from '@/components/research/PictogramSection'
import { MarketCapacitySection } from '@/components/research/MarketCapacitySection'
import { MacroAndCompetitorsSection } from '@/components/research/MacroAndCompetitorsSection'

export const metadata: Metadata = {
  title: 'Исследование и рынок',
  description:
    'Первичный опрос учащихся Минска (N = 115 → 48), живые пиктограммы и методика IBM SPSS Statistics, сценарная ёмкость рынка 176,9 тыс., макрофон НБРБ и сравнение конкурентов.',
}

export default function ResearchPage() {
  return (
    <>
      <SampleFunnelSection />
      <PictogramSection />
      <MarketCapacitySection />
      <MacroAndCompetitorsSection />
    </>
  )
}
