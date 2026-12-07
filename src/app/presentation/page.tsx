import type { Metadata } from 'next'
import { PresentationDeck } from '@/components/presentation/PresentationDeck'

export const metadata: Metadata = {
  title: 'Презентация проекта (17 сцен)',
  description:
    'Интерактивная презентация проекта MyCap «Первый капитал» для мультиборда и зрителей: 17 сцен в едином стиле сайта и быстрые переходы к аналитике и демо-приложению.',
}

export default function PresentationPage() {
  return <PresentationDeck mode="viewer" />
}
