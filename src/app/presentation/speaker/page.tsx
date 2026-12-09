import type { Metadata } from 'next'
import { PresentationDeck } from '@/components/presentation/PresentationDeck'

export const metadata: Metadata = {
  title: 'Презентация — Режим выступающего',
  description:
    'Закрытый режим выступающего для презентации проекта MyCap «Первый капитал»: тайминг, реплики спикеров, подсказки действий и резерв FAQ.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function PresentationSpeakerPage() {
  return <PresentationDeck mode="speaker" />
}
