import type { Metadata } from 'next'
import { PRESENTATION_SCENES } from '@/data/presentation'
import { PresentationDeck } from '@/components/presentation/PresentationDeck'

export const metadata: Metadata = {
  title: `Презентация проекта (${PRESENTATION_SCENES.length} сцен)`,
  description:
    `Интерактивная презентация проекта MyCap «Первый капитал»: ${PRESENTATION_SCENES.length} сцен в едином стиле сайта и быстрые переходы к аналитике, маркетингу и демо-приложению.`,
}

export default function PresentationPage() {
  return <PresentationDeck mode="viewer" />
}
