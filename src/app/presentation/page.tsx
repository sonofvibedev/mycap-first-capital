import type { Metadata } from 'next'
import { PresentationDeck } from '@/components/presentation/PresentationDeck'

export const metadata: Metadata = {
  title: 'Презентация проекта (17 сцен)',
  description:
    'Интерактивная презентация проекта MyCap «Первый капитал» для мультиборда и докладчиков: 17 сцен в едином стиле сайта, два режима просмотра, шпаргалка выступающего и быстрые переходы к аналитике.',
}

export default function PresentationPage() {
  return <PresentationDeck />
}
